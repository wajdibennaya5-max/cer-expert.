/** Valeurs metier centralisees : un seul endroit a modifier pour toute l'application. */

export const TRADES = {
  ELECTRICITE: { label: "Électricité", accent: "cuivre" },
  PLOMBERIE: { label: "Plomberie", accent: "patine" },
} as const;
export type Trade = keyof typeof TRADES;
export const TRADE_KEYS = Object.keys(TRADES) as Trade[];

export const REQUEST_STATUSES = [
  "NOUVEAU",
  "EN_COURS",
  "EN_ATTENTE",
  "DEVIS_ENVOYE",
  "ACCEPTE",
  "REFUSE",
  "TERMINE",
  "ARCHIVE",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  NOUVEAU: "Nouveau",
  EN_COURS: "En cours",
  EN_ATTENTE: "En attente",
  DEVIS_ENVOYE: "Devis envoyé",
  ACCEPTE: "Accepté",
  REFUSE: "Refusé",
  TERMINE: "Terminé",
  ARCHIVE: "Archivé",
};

export const BOOKING_STATUSES = ["CONFIRME", "DEPLACE", "ANNULE", "TERMINE"] as const;
export const BOOKING_STATUS_LABELS: Record<string, string> = {
  CONFIRME: "Confirmé",
  DEPLACE: "Déplacé",
  ANNULE: "Annulé",
  TERMINE: "Terminé",
};

export const URGENCIES = [
  { value: "URGENT", label: "Urgent — sous 2 h", hint: "Danger, dégât des eaux, coupure totale" },
  { value: "RAPIDE", label: "Rapide — dans la journée", hint: "Gêne importante mais sans danger" },
  { value: "NORMAL", label: "Sous 48 h", hint: "Le problème peut attendre un jour ou deux" },
  { value: "PLANIFIE", label: "À planifier", hint: "Travaux prévus, rénovation, devis" },
] as const;

/** Problemes proposes par le diagnostic guide, par metier. */
export const PROBLEMS: Record<Trade, { value: string; label: string; questions: DiagQuestion[] }[]> = {
  ELECTRICITE: [
    {
      value: "PANNE_TOTALE",
      label: "Plus d'électricité",
      questions: [
        { id: "voisins", label: "Vos voisins ont-ils du courant ?", options: ["Oui", "Non", "Je ne sais pas"] },
        { id: "disjoncteur", label: "Le disjoncteur général est-il baissé ?", options: ["Oui", "Non", "Je ne sais pas"] },
      ],
    },
    {
      value: "DISJONCTEUR",
      label: "Le disjoncteur saute",
      questions: [
        { id: "frequence", label: "À quelle fréquence ?", options: ["En permanence", "Plusieurs fois par jour", "De temps en temps"] },
        { id: "appareil", label: "Cela arrive-t-il en branchant un appareil précis ?", options: ["Oui", "Non"] },
      ],
    },
    {
      value: "PRISE",
      label: "Prise ou interrupteur défectueux",
      questions: [{ id: "nombre", label: "Combien de points sont concernés ?", options: ["1", "2 à 5", "Plus de 5"] }],
    },
    {
      value: "ECLAIRAGE",
      label: "Problème d'éclairage",
      questions: [{ id: "type", label: "De quoi s'agit-il ?", options: ["Ne s'allume plus", "Clignote", "Installation nouvelle"] }],
    },
    {
      value: "TABLEAU",
      label: "Tableau électrique",
      questions: [{ id: "age", label: "Âge approximatif de l'installation", options: ["Moins de 10 ans", "10 à 25 ans", "Plus de 25 ans", "Je ne sais pas"] }],
    },
    {
      value: "ECHAUFFEMENT",
      label: "Odeur de brûlé ou échauffement",
      questions: [{ id: "coupe", label: "Avez-vous coupé le courant ?", options: ["Oui", "Non"] }],
    },
    { value: "AUTRE_ELEC", label: "Autre problème électrique", questions: [] },
  ],
  PLOMBERIE: [
    {
      value: "FUITE",
      label: "Fuite d'eau",
      questions: [
        { id: "debit", label: "Quel débit ?", options: ["Goutte à goutte", "Filet continu", "Écoulement important"] },
        { id: "arret", label: "Avez-vous coupé l'arrivée d'eau ?", options: ["Oui", "Non", "Je ne trouve pas la vanne"] },
      ],
    },
    {
      value: "BOUCHON",
      label: "Canalisation bouchée",
      questions: [{ id: "endroit", label: "Où ?", options: ["Évier", "Lavabo", "Douche ou baignoire", "WC", "Plusieurs points"] }],
    },
    { value: "ROBINET", label: "Robinet ou mitigeur", questions: [{ id: "souci", label: "Le souci", options: ["Fuit", "Ne coupe plus", "À remplacer"] }] },
    { value: "WC", label: "WC", questions: [{ id: "souci", label: "Le souci", options: ["Ne se vide pas", "Fuit", "Chasse cassée", "À remplacer"] }] },
    { value: "CHAUFFE_EAU", label: "Chauffe-eau", questions: [{ id: "souci", label: "Le souci", options: ["Plus d'eau chaude", "Fuit", "Fait du bruit", "À remplacer"] }] },
    { value: "PRESSION", label: "Faible pression", questions: [{ id: "etendue", label: "Où ?", options: ["Un seul point d'eau", "Tout le logement"] }] },
    { value: "AUTRE_PLOMB", label: "Autre problème de plomberie", questions: [] },
  ],
};

export type DiagQuestion = { id: string; label: string; options: string[] };

export function problemLabel(trade: string, value: string): string {
  const list = PROBLEMS[trade as Trade] ?? [];
  return list.find((p) => p.value === value)?.label ?? value;
}

/** Limites d'upload : appliquees cote serveur ET cote navigateur. */
export const UPLOAD = {
  maxBytes: 5 * 1024 * 1024,
  maxFiles: 4,
  mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
};
