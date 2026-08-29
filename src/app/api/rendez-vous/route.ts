import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { bookingSchema } from "@/lib/validation";
import { handle, ok, fail } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";
import { makeReference } from "@/lib/utils";
import { upsertClient } from "@/lib/clients";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  return handle(async () => {
    const quota = limit(`rdv:${clientIp(request)}`, 5, 10 * 60_000);
    if (!quota.ok) {
      return NextResponse.json({ ok: false, message: "Trop de réservations. Appelez-nous." }, { status: 429 });
    }

    const d = bookingSchema.parse(await request.json());
    const s = await getSettings();

    // Le creneau doit exister dans la configuration : on ne fait pas confiance
    // a ce qui vient du navigateur.
    if (!s.slots.includes(d.slot)) return fail("Ce créneau n'existe pas.", 422, { slot: "Créneau invalide." });

    const jour = new Date(`${d.date}T00:00:00`);
    if (Number.isNaN(jour.getTime()) || !s.workingDays.includes(jour.getDay())) {
      return fail("Nous n'intervenons pas ce jour-là.", 422, { date: "Jour non travaillé." });
    }

    const bloque = await prisma.blockedPeriod.findFirst({ where: { from: { lte: d.date }, to: { gte: d.date } } });
    if (bloque) return fail("Cette période n'est pas disponible.", 422, { date: "Période indisponible." });

    const client = await upsertClient(d);

    try {
      const rdv = await prisma.booking.create({
        data: {
          reference: makeReference("RDV"),
          date: d.date,
          slot: d.slot,
          description: d.description || null,
          address: d.address,
          city: d.city,
          serviceId: d.serviceId || null,
          clientId: client.id,
        },
      });
      return ok({ reference: rdv.reference, date: rdv.date, slot: rdv.slot }, 201);
    } catch (error) {
      // Contrainte d'unicite (date, creneau) : quelqu'un a reserve entre-temps.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return fail("Ce créneau vient d'être réservé. Choisissez-en un autre.", 409);
      }
      throw error;
    }
  });
}

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const rdv = await prisma.booking.findMany({
      include: { client: true, service: { select: { title: true } } },
      orderBy: [{ date: "asc" }, { slot: "asc" }],
      take: 200,
    });
    return ok(rdv);
  });
}
