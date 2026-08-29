import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { projectSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const d = projectSchema.partial().parse(await request.json());
    const { servicesDone, gallery, ...reste } = d;
    const projet = await prisma.project.update({
      where: { id },
      data: {
        ...reste,
        ...(servicesDone ? { servicesDone: JSON.stringify(servicesDone) } : {}),
        ...(gallery ? { gallery: JSON.stringify(gallery) } : {}),
      },
    });
    return ok(projet);
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.project.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
