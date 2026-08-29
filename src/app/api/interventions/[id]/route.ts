import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { statusUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const patch = statusUpdateSchema.parse(await request.json());
    const intervention = await prisma.intervention.update({ where: { id }, data: patch });
    return ok(intervention);
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.intervention.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
