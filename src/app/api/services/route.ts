import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { serviceSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const services = await prisma.service.findMany({ orderBy: [{ trade: "asc" }, { position: "asc" }] });
    return ok(services);
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    await requireAdmin();
    const d = serviceSchema.parse(await request.json());
    const service = await prisma.service.create({ data: d });
    return ok(service, 201);
  });
}
