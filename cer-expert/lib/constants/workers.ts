/**
 * Équipe chantier — données de seed pour la table Convex `workers`.
 *
 * Source : Pointage_CER_2025-2026.xlsx. Ces 12 noms forment l'équipe
 * permanente présente sur la quasi-totalité des feuilles mensuelles
 * (01-2025 → 06-2026). Le fichier contient aussi des intérimaires
 * ponctuels (ex. Ghazi Sehli, Ilyes Chagaoubi, Hazem Khmiri, Raed Triki,
 * Ghazi Heni...) qui n'apparaissent que sur 1-2 mois : plutôt que de les
 * coder en dur, le module Pointage permet d'ajouter/retirer un ouvrier à
 * la volée (CRUD sur `workers`), ce seed ne couvre que le noyau fixe.
 *
 * "Poste" reprend les intitulés réellement utilisés dans la feuille de
 * temps du Journal ("Chef d'équipe", "Technicien").
 */

export type WorkerPost = "Chef d'équipe" | "Chef chantier" | "Superviseur" | "Technicien";

export interface WorkerSeed {
  fullName: string;
  post: WorkerPost;
}

export const WORKERS: WorkerSeed[] = [
  { fullName: "Wajdi Bennaya", post: "Chef d'équipe" },
  { fullName: "Salah Bettaher", post: "Technicien" },
  { fullName: "Adel Souidi", post: "Technicien" },
  { fullName: "Alaeddin Hammammi", post: "Technicien" },
  { fullName: "Boujemaa Ferchichi", post: "Technicien" },
  { fullName: "Saifeddin Talhaoui", post: "Technicien" },
  { fullName: "Saifeddin Bahri", post: "Technicien" },
  { fullName: "Mohamed aziz filali", post: "Technicien" },
  { fullName: "Amen jendoubi", post: "Technicien" },
  { fullName: "Chiheb gassoumi", post: "Technicien" },
  { fullName: "Oussama hammami", post: "Technicien" },
  { fullName: "Sameh Ayadi", post: "Technicien" },
];

/** Rôles applicatifs (authentification), distincts du "Poste" terrain ci-dessus. */
export const APP_ROLES = ["Chef d'équipe", "Chef chantier", "Superviseur"] as const;
export type AppRole = (typeof APP_ROLES)[number];

/** Les 3 états du pointage, dans l'ordre du cycle de clic (voir PointageGrid). */
export const POINTAGE_STATES = ["present", "absent", "conge"] as const;
export type PointageState = (typeof POINTAGE_STATES)[number];

export const POINTAGE_LABELS: Record<PointageState, { icon: string; label: string }> = {
  present: { icon: "✔️", label: "Présent" },
  absent: { icon: "✖️", label: "Absent" },
  conge: { icon: "🏖️", label: "Congé / JF" },
};
