import { NextResponse } from "next/server";
import { authenticate, createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { handle, ok, fail } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  return handle(async () => {
    // 5 tentatives par quart d'heure et par adresse IP.
    const quota = limit(`login:${clientIp(request)}`, 5, 15 * 60_000);
    if (!quota.ok) {
      return NextResponse.json(
        { ok: false, message: `Trop de tentatives. Réessayez dans ${Math.ceil(quota.retryAfter / 60)} minutes.` },
        { status: 429, headers: { "Retry-After": String(quota.retryAfter) } },
      );
    }

    const donnees = loginSchema.parse(await request.json());
    const admin = await authenticate(donnees.email, donnees.password);
    // Message volontairement identique dans les deux cas : ne revele pas
    // si l'adresse existe.
    if (!admin) return fail("Identifiants incorrects.", 401);

    await createSession({ sub: admin.id, email: admin.email, name: admin.name, role: admin.role });
    return ok({ name: admin.name });
  });
}
