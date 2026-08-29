import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { reviewSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";
import { requireAdmin } from "@/lib/auth";

/** Depot d'un avis par un client. Il reste invisible tant que vous ne l'avez pas publie. */
export async function POST(request: Request) {
  return handle(async () => {
    const quota = limit(`avis:${clientIp(request)}`, 3, 60 * 60_000);
    if (!quota.ok) {
      return NextResponse.json({ ok: false, message: "Trop d'avis envoyés depuis cet appareil." }, { status: 429 });
    }
    const d = reviewSchema.parse(await request.json());
    await prisma.review.create({
      data: {
        author: d.author,
        city: d.city || null,
        rating: d.rating,
        comment: d.comment,
        serviceId: d.serviceId || null,
        published: false,
      },
    });
    return ok({ recu: true }, 201);
  });
}

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const avis = await prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return ok(avis);
  });
}
