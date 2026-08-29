import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { handle, ok } from "@/lib/api";

/**
 * Calendrier public : jours ouvrés configurés, moins les périodes bloquées,
 * moins les créneaux déjà réservés, moins le délai de prévenance.
 */
export async function GET() {
  return handle(async () => {
    const s = await getSettings();
    const maintenant = new Date();
    const limiteBasse = new Date(maintenant.getTime() + s.bookingLeadHours * 3600_000);

    const [reserves, blocages] = await Promise.all([
      prisma.booking.findMany({ select: { date: true, slot: true } }),
      prisma.blockedPeriod.findMany(),
    ]);
    const pris = new Set(reserves.map((r) => `${r.date}|${r.slot}`));

    const jours = [];
    for (let i = 0; i < s.bookingHorizonDays; i++) {
      const jour = new Date(maintenant);
      jour.setDate(jour.getDate() + i);
      if (!s.workingDays.includes(jour.getDay())) continue;

      const date = jour.toISOString().slice(0, 10);
      if (blocages.some((b) => date >= b.from && date <= b.to)) continue;

      const slots = s.slots.map((slot) => {
        const [h, m] = slot.split(":").map(Number);
        const debut = new Date(jour);
        debut.setHours(h, m, 0, 0);
        return { slot, libre: !pris.has(`${date}|${slot}`) && debut > limiteBasse };
      });

      if (slots.some((c) => c.libre)) {
        jours.push({
          date,
          label: new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "2-digit", month: "short" }).format(jour),
          slots,
        });
      }
      if (jours.length >= 14) break;
    }

    return ok({ jours });
  });
}
