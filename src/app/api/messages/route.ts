import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { messageSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";
import { requireAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  return handle(async () => {
    const quota = limit(`message:${clientIp(request)}`, 5, 10 * 60_000);
    if (!quota.ok) {
      return NextResponse.json({ ok: false, message: "Trop de messages envoyés. Réessayez plus tard." }, { status: 429 });
    }
    const d = messageSchema.parse(await request.json());
    await prisma.message.create({
      data: { name: d.name, phone: d.phone, email: d.email || null, subject: d.subject, body: d.body },
    });
    return ok({ envoye: true }, 201);
  });
}

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const messages = await prisma.message.findMany({ where: { archived: false }, orderBy: { createdAt: "desc" }, take: 200 });
    return ok(messages);
  });
}
