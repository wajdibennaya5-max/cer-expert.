import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { quoteUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const patch = quoteUpdateSchema.parse(await request.json());
    const devis = await prisma.quote.update({ where: { id }, data: patch });
    return ok(devis);
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.quote.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
