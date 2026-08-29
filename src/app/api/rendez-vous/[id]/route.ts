import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { BOOKING_STATUSES } from "@/lib/constants";

const patchSchema = z.object({
  status: z.enum(BOOKING_STATUSES as unknown as [string, ...string[]]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  slot: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  internalNote: z.string().max(2000).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    const patch = patchSchema.parse(await request.json());
    const rdv = await prisma.booking.update({ where: { id }, data: patch });
    return ok(rdv);
  });
}

/** Supprimer un rendez-vous libère immédiatement le créneau côté site public. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { id } = await params;
    await prisma.booking.delete({ where: { id } });
    return ok({ supprime: true });
  });
}
