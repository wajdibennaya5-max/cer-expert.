import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { quoteSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";
import { makeReference } from "@/lib/utils";
import { upsertClient } from "@/lib/clients";
import { requireAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  return handle(async () => {
    const quota = limit(`devis:${clientIp(request)}`, 5, 10 * 60_000);
    if (!quota.ok) {
      return NextResponse.json({ ok: false, message: "Trop de demandes envoyées. Réessayez plus tard." }, { status: 429 });
    }

    const d = quoteSchema.parse(await request.json());
    const client = await upsertClient(d);

    const devis = await prisma.quote.create({
      data: {
        reference: makeReference("DEV"),
        trade: d.trade,
        need: d.need,
        budget: d.budget || null,
        photos: JSON.stringify(d.photos ?? []),
        address: d.address,
        city: d.city,
        preferredDate: d.preferredDate || null,
        serviceId: d.serviceId || null,
        clientId: client.id,
      },
    });

    console.info("[devis] nouvelle demande", devis.reference);
    return ok({ reference: devis.reference }, 201);
  });
}

export async function GET(request: Request) {
  return handle(async () => {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;
    const devis = await prisma.quote.findMany({
      where: status ? { status } : {},
      include: { client: true, service: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return ok(devis);
  });
}
