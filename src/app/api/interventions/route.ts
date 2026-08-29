import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { interventionSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";
import { makeReference } from "@/lib/utils";
import { upsertClient } from "@/lib/clients";
import { requireAdmin } from "@/lib/auth";

/** Depot d'une demande d'intervention (public). */
export async function POST(request: Request) {
  return handle(async () => {
    const quota = limit(`intervention:${clientIp(request)}`, 5, 10 * 60_000);
    if (!quota.ok) {
      return NextResponse.json({ ok: false, message: "Trop de demandes envoyées. Appelez-nous directement." }, { status: 429 });
    }

    const d = interventionSchema.parse(await request.json());
    const client = await upsertClient(d);
    const reference = makeReference("INT");

    const intervention = await prisma.intervention.create({
      data: {
        reference,
        trade: d.trade,
        problem: d.problem,
        answers: JSON.stringify(d.answers ?? []),
        urgency: d.urgency,
        description: d.description || null,
        photos: JSON.stringify(d.photos ?? []),
        address: d.address,
        city: d.city,
        preferredDate: d.preferredDate || null,
        preferredSlot: d.preferredSlot || null,
        serviceId: d.serviceId || null,
        clientId: client.id,
      },
    });

    // Point d'extension : envoi d'un e-mail ou d'un SMS de confirmation.
    // Voir README, section « Notifications ».
    console.info("[intervention] nouvelle demande", intervention.reference, d.urgency);

    return ok({ reference: intervention.reference }, 201);
  });
}

/** Liste pour l'administration. */
export async function GET(request: Request) {
  return handle(async () => {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;

    const interventions = await prisma.intervention.findMany({
      where: status ? { status } : {},
      include: { client: true, service: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return ok(interventions);
  });
}
