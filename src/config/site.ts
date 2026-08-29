/**
 * VALEURS DE DEMONSTRATION.
 * Tout ce qui suit est modifiable depuis /admin/parametres sans toucher au code.
 * Ce fichier ne sert que de valeur de repli si un reglage n'a jamais ete enregistre.
 * Les entrees marquees [DEMO] sont fictives : remplacez-les avant la mise en ligne.
 */
export const defaultSettings = {
  businessName: "Cuivre & Courant", // [DEMO]
  tagline: "Électricité et plomberie, du dépannage d'urgence à la rénovation complète.",
  legalName: "Cuivre & Courant SARL", // [DEMO]
  phone: "+216 00 000 000", // [DEMO]
  whatsapp: "+216 00 000 000", // [DEMO]
  email: "contact@exemple.tn", // [DEMO]
  addressLine: "12 rue de l'Artisanat, Ariana", // [DEMO]
  zones: ["Ariana", "Tunis", "La Marsa", "Raoued", "Soukra", "Ben Arous"], // [DEMO]
  hours: "Lundi – samedi : 8 h – 19 h",
  emergencyAvailable: true,
  emergencyNote: "Urgences 7 j/7, intervention sous 2 h dans la zone couverte.",
  currency: "TND",
  showPrices: false,
  stats: [
    { value: "12", label: "ans de métier" },
    { value: "2 h", label: "délai moyen en urgence" },
    { value: "1 400+", label: "interventions réalisées" },
    { value: "2 ans", label: "garantie sur la main-d'œuvre" },
  ],
  socials: { facebook: "", instagram: "", linkedin: "" },
  mapEmbedUrl: "",
  seoTitle: "Électricien et plombier — dépannage, installation, rénovation",
  seoDescription:
    "Dépannage électrique et plomberie 7 j/7, installation, mise aux normes et rénovation. Devis gratuit, intervention rapide.",
  // Reservation en ligne
  workingDays: [1, 2, 3, 4, 5, 6], // 0 = dimanche
  slots: ["08:00", "09:30", "11:00", "14:00", "15:30", "17:00"],
  bookingLeadHours: 4, // delai minimum entre la reservation et le rendez-vous
  bookingHorizonDays: 30, // profondeur du calendrier propose
};

export type SiteSettings = typeof defaultSettings;
