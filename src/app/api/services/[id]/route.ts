import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { serviceSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const d = serviceSchema.partial().parse(await request.json());
    const service = await prisma.service.update({ where: { id }, data: d });
    return ok(service);
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.service.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
