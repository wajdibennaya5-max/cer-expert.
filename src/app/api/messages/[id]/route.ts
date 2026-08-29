import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

const patchSchema = z.object({ read: z.boolean().optional(), archived: z.boolean().optional() });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const message = await prisma.message.update({ where: { id }, data: patchSchema.parse(await request.json()) });
    return ok(message);
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.message.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
