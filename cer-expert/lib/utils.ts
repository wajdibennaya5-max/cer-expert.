import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Liste des jours d'un mois donné ("YYYY-MM") sous forme "YYYY-MM-DD". */
export function daysInMonth(yearMonth: string): string[] {
  const [year, month] = yearMonth.split("-").map(Number);
  const count = new Date(year, month, 0).getDate();
  return Array.from({ length: count }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    const m = String(month).padStart(2, "0");
    return `${year}-${m}-${day}`;
  });
}

export function todayYearMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const WEEKDAY_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
export function weekdayLabel(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  return WEEKDAY_FR[d.getDay()];
}

export function isWeekendIso(isoDate: string): boolean {
  const d = new Date(isoDate + "T00:00:00");
  return d.getDay() === 0 || d.getDay() === 6;
}

/**
 * Convex enveloppe les erreurs lancées côté serveur dans un message du
 * type "Uncaught Error: <message original> at ...". On extrait juste la
 * partie utile pour l'afficher proprement dans l'UI.
 */
export function parseConvexError(err: unknown): string {
  if (err instanceof Error) {
    const match = err.message.match(/Uncaught Error:\s*(.+?)(\s+at .+)?$/s);
    if (match) return match[1].trim();
    return err.message;
  }
  return "Une erreur est survenue.";
}
