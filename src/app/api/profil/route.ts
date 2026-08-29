import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin, hashPassword, verifyPassword } from "@/lib/auth";
import { handle, ok, fail } from "@/lib/api";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, "10 caractères minimum"),
});

export async function PATCH(request: Request) {
  return handle(async () => {
    const session = await requireAdmin();
    const { currentPassword, newPassword } = schema.parse(await request.json());

    const admin = await prisma.admin.findUnique({ where: { id: session.sub } });
    if (!admin) return fail("Compte introuvable.", 404);

    const correct = await verifyPassword(currentPassword, admin.passwordHash);
    if (!correct) return fail("Mot de passe actuel incorrect.", 403);

    await prisma.admin.update({ where: { id: admin.id }, data: { passwordHash: await hashPassword(newPassword) } });
    return ok({ modifie: true });
  });
}
