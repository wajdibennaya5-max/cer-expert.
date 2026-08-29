import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

const patchSchema = z.object({
  published: z.boolean().optional(),
  author: z.string().min(2).max(60).optional(),
  city: z.string().max(60).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().min(5).max(1000).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const avis = await prisma.review.update({ where: { id }, data: patchSchema.parse(await request.json()) });
    return ok(avis);
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.review.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
