/**
 * Référentiel des codes tâches (C1 → C46).
 *
 * Source : feuille "Codes de taches" du fichier
 * Feuille_de_saisie_Wajdi_Ben_Naya_P05-F03.xlsx (extraction exacte, 46 lignes).
 *
 * Utilisé pour :
 *  - la liste déroulante "Code tâche" de la feuille de temps (Journal)
 *  - le mapping "VLOOKUP" Code -> Tâche + Unité (auto-remplissage)
 *  - la liste déroulante "Quantités travaillées"
 *
 * Ce fichier sert de SEED initial pour la table Convex `taskCodes` (voir
 * convex/tasks.ts) plutôt que d'être codé en dur dans l'UI : un Superviseur
 * peut ainsi corriger un libellé ou ajouter un code C47 sans redéploiement.
 */

export type TaskUnit =
  | "kWc"
  | "module"
  | "ml"
  | "pcs"
  | "chaine PV"
  | "pt de câblage"
  | "lot";

export interface TaskCodeDef {
  code: string;
  name: string;
  unit: TaskUnit;
}

export const TASKS: Record<string, TaskCodeDef> = {
  C1: { code: "C1", name: "Supervision de travaux", unit: "kWc" },
  C2: { code: "C2", name: "Mobilisation / Livraison", unit: "kWc" },
  C3: { code: "C3", name: "Installation structure - structure à ballast", unit: "module" },
  C4: { code: "C4", name: "Installation structure - structure minirail sur charpente", unit: "module" },
  C5: { code: "C5", name: "Installation structure - structure rail sur charpente", unit: "module" },
  C6: { code: "C6", name: "Installation structure - structure type Wagner Tric F Duo", unit: "module" },
  C7: { code: "C7", name: "Installation structure - structure type Wagner Tric B", unit: "module" },
  C8: { code: "C8", name: "Installation module - structure à ballast ou au sol", unit: "module" },
  C9: { code: "C9", name: "Installation module - structure minirail sur charpente", unit: "module" },
  C10: { code: "C10", name: "Installation module - structure rail sur charpente", unit: "module" },
  C11: { code: "C11", name: "Installation module - structure type Wagner Tric F Duo", unit: "module" },
  C12: { code: "C12", name: "Installation module - structure type Wagner Tric B", unit: "module" },
  C13: { code: "C13", name: "Installation chemin de câble de inférieur ou égale à 150", unit: "ml" },
  C14: { code: "C14", name: "Installation chemin de câble supérieur à 150", unit: "ml" },
  C15: { code: "C15", name: "Tirage et fixation câble inférieur à 10 mm² - pose sur chemin de câble", unit: "ml" },
  C16: { code: "C16", name: "Tirage et fixation câble entre 10 et 35 mm² - pose sur chemin de câble", unit: "ml" },
  C17: { code: "C17", name: "Tirage et fixation câble AC entre 50 et 95 mm² - pose sur chemin de câble", unit: "ml" },
  C18: { code: "C18", name: "Tirage et fixation câble AC supérieur à 95 mm² - pose sur chemin de câble", unit: "ml" },
  C19: { code: "C19", name: "Tirage et fixation câble inférieur à 10 mm² - tirage dans fourreau", unit: "ml" },
  C20: { code: "C20", name: "Tirage et fixation câble entre 10 et 35 mm² - tirage dans fourreau", unit: "ml" },
  C21: { code: "C21", name: "Tirage et fixation câble AC entre 50 et 95 mm² - tirage dans fourreau", unit: "ml" },
  C22: { code: "C22", name: "Tirage et fixation câble AC supérieur à 95 mm² - tirage dans fourreau", unit: "ml" },
  C23: { code: "C23", name: "Installation onduleur inférieur à 100 kW", unit: "pcs" },
  C24: { code: "C24", name: "Installation onduleur supérieur à 100 kW", unit: "pcs" },
  C25: { code: "C25", name: "Installation coffret", unit: "pcs" },
  C26: { code: "C26", name: "Installation armoire", unit: "pcs" },
  C27: { code: "C27", name: "Installation disjoncteur de tête", unit: "pcs" },
  C28: { code: "C28", name: "Installation capteur température", unit: "pcs" },
  C29: { code: "C29", name: "Installation pyranomètre", unit: "pcs" },
  C30: { code: "C30", name: "Installation station météo compacte", unit: "pcs" },
  C31: { code: "C31", name: "Câblage DC", unit: "chaine PV" },
  C32: { code: "C32", name: "Câblage AC", unit: "pt de câblage" },
  C33: { code: "C33", name: "Câblage courant faible", unit: "pt de câblage" },
  C34: { code: "C34", name: "MALT", unit: "kWc" },
  C35: { code: "C35", name: "Essais DC", unit: "kWc" },
  C36: { code: "C36", name: "Essais AC", unit: "kWc" },
  C37: { code: "C37", name: "Installation et câblage tableau de comptage MT", unit: "lot" },
  C38: { code: "C38", name: "Installation et câblage tableau de comptage BT", unit: "lot" },
  C39: { code: "C39", name: "Installation et câblage coffret de découplage", unit: "lot" },
  C40: { code: "C40", name: "Nettoyage site / démobilisation", unit: "kWc" },
  C41: { code: "C41", name: "Paramétrage onduleur", unit: "pcs" },
  C42: { code: "C42", name: "Paramétrage dongle", unit: "pcs" },
  C43: { code: "C43", name: "Paramétrage datalogger", unit: "pcs" },
  C44: { code: "C44", name: "Paramétrage PPC", unit: "pcs" },
  C45: { code: "C45", name: "Visite de maintenance préventive", unit: "kWc" },
  C46: { code: "C46", name: "Nettoyage modules", unit: "pcs" },
};

export const TASK_CODE_LIST: TaskCodeDef[] = Object.values(TASKS);

/** VLOOKUP helper used by the timesheet table: Code -> {Tâche, Unité}. */
export function lookupTask(code: string | undefined | null): TaskCodeDef | undefined {
  if (!code) return undefined;
  return TASKS[code.trim().toUpperCase()];
}
