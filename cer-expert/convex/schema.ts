import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Schéma Convex — CER Expert
 *
 * Les tables `journalReports`, `timesheetEntries`, `supplyEntries`,
 * `quantityEntries` et `visits` reproduisent fidèlement la structure de
 * Feuille_de_saisie_Wajdi_Ben_Naya_P05-F03.xlsx (feuille "Journal
 * chantier") : météo (4 booléens), températures min/max, 2 arrêts de
 * travail distincts (météo / fournitures), feuille de temps, tableau
 * d'approvisionnement, tableau de quantités, et visites.
 */
export default defineSchema({
  // ---------------------------------------------------------------------
  // Authentification (OTP par email, sans mot de passe)
  // ---------------------------------------------------------------------
  users: defineTable({
    email: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    role: v.union(
      v.literal("Chef d'équipe"),
      v.literal("Chef chantier"),
      v.literal("Superviseur"),
    ),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  otpCodes: defineTable({
    email: v.string(),
    code: v.string(), // hashed in production — see convex/auth.ts note
    expiresAt: v.number(),
    consumed: v.boolean(),
  }).index("by_email", ["email"]),

  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_user", ["userId"]),

  // ---------------------------------------------------------------------
  // Projets (Dashboard CRUD)
  // ---------------------------------------------------------------------
  projects: defineTable({
    code: v.string(), // ex. "SAVINORD" — "Code projet" du Journal
    name: v.string(),
    location: v.string(),
    kwc: v.number(), // puissance du projet, en kWc
    status: v.union(v.literal("actif"), v.literal("en_pause"), v.literal("termine")),
    createdBy: v.id("users"),
    createdAt: v.number(),
  }).index("by_code", ["code"]),

  // ---------------------------------------------------------------------
  // Équipe (Pointage + sélecteur "Nom" du Journal)
  // ---------------------------------------------------------------------
  workers: defineTable({
    fullName: v.string(),
    post: v.union(
      v.literal("Chef d'équipe"),
      v.literal("Chef chantier"),
      v.literal("Superviseur"),
      v.literal("Technicien"),
    ),
    active: v.boolean(),
  }).index("by_active", ["active"]),

  // ---------------------------------------------------------------------
  // Référentiel des codes tâches (seed: lib/constants/tasks.ts)
  // ---------------------------------------------------------------------
  taskCodes: defineTable({
    code: v.string(), // "C1".."C46"
    name: v.string(),
    unit: v.string(),
  }).index("by_code", ["code"]),

  // ---------------------------------------------------------------------
  // Journal de chantier — un document par (projet, date)
  // ---------------------------------------------------------------------
  journalReports: defineTable({
    projectId: v.id("projects"),
    date: v.string(), // "YYYY-MM-DD"

    // Météo — 4 booléens indépendants, comme la feuille Excel
    weather: v.object({
      ensoleille: v.boolean(),
      nuageux: v.boolean(),
      pluvieux: v.boolean(),
      venteux: v.boolean(),
    }),
    temperatureMinC: v.optional(v.number()),
    temperatureMaxC: v.optional(v.number()),
    terrainState: v.optional(v.string()), // ex. "Non praticable"

    // Arrêts de travail (2 causes distinctes, comme l'Excel)
    weatherStoppage: v.boolean(),
    weatherStoppageHours: v.optional(v.number()),
    supplyStoppage: v.boolean(),
    supplyStoppageHours: v.optional(v.number()),

    // Texte libre
    hseNotes: v.optional(v.string()), // "Accidents de travail / HSE"
    remarksRaw: v.optional(v.string()), // saisie brute de l'utilisateur
    remarksAi: v.optional(v.string()), // paragraphe généré par l'IA
    photosUrl: v.optional(v.string()), // lien Google Drive

    // Signature biométrique (simulation)
    signedBy: v.optional(v.id("users")),
    signedAt: v.optional(v.number()),

    // Statut d'envoi
    status: v.union(v.literal("brouillon"), v.literal("valide_envoye")),
    sentAt: v.optional(v.number()),
    pdfStorageId: v.optional(v.id("_storage")),

    createdBy: v.id("users"),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_project_and_date", ["projectId", "date"]),

  // Feuille de temps — lignes "No. / Nom / Poste / Tâche / Code / Temps"
  timesheetEntries: defineTable({
    reportId: v.id("journalReports"),
    rowNo: v.number(),
    workerId: v.optional(v.id("workers")),
    workerNameOverride: v.optional(v.string()), // pour la ligne "Autre"
    post: v.optional(v.string()),
    taskCode: v.optional(v.string()), // "C1".."C46" -> VLOOKUP
    taskName: v.optional(v.string()), // dérivé du code, dénormalisé pour le PDF
    hours: v.optional(v.number()),
  }).index("by_report", ["reportId"]),

  // Approvisionnement (Matériel / Engins / Livraison)
  supplyEntries: defineTable({
    reportId: v.id("journalReports"),
    rowNo: v.number(),
    equipmentType: v.optional(v.string()),
    rentalHours: v.optional(v.number()),
    deliveryNoteNumber: v.optional(v.string()),
    arrivalTime: v.optional(v.string()),
    unloadingEndTime: v.optional(v.string()),
  }).index("by_report", ["reportId"]),

  // Quantités travaillées — lignes "Code de tâches / Détail / Unité / Quantité"
  quantityEntries: defineTable({
    reportId: v.id("journalReports"),
    rowNo: v.number(),
    taskCode: v.optional(v.string()),
    detail: v.optional(v.string()),
    unit: v.optional(v.string()),
    quantity: v.optional(v.number()),
  }).index("by_report", ["reportId"]),

  // Visites
  visits: defineTable({
    reportId: v.id("journalReports"),
    visitorName: v.string(),
    organization: v.optional(v.string()),
    reason: v.optional(v.string()),
  }).index("by_report", ["reportId"]),

  // ---------------------------------------------------------------------
  // Pointage — une ligne par (ouvrier, jour)
  // ---------------------------------------------------------------------
  pointageEntries: defineTable({
    workerId: v.id("workers"),
    date: v.string(), // "YYYY-MM-DD"
    state: v.union(v.literal("present"), v.literal("absent"), v.literal("conge")),
    affectation: v.optional(v.string()), // chantier/client du jour (vu dans l'Excel: "Ennakl", "MEGA"...)
    note: v.optional(v.string()), // ex. "+4h", "Récupération 12/04/2026"
    updatedBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_worker_and_date", ["workerId", "date"])
    .index("by_date", ["date"]),
});
