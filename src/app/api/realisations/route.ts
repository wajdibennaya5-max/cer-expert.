import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { projectSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const projets = await prisma.project.findMany({ orderBy: { position: "asc" } });
    return ok(projets);
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    await requireAdmin();
    const d = projectSchema.parse(await request.json());
    const projet = await prisma.project.create({
      data: { ...d, servicesDone: JSON.stringify(d.servicesDone), gallery: JSON.stringify(d.gallery) },
    });
    return ok(projet, 201);
  });
}
