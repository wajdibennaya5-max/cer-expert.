import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { EditeurServices, type ServiceItem } from "@/components/admin/EditeurServices";

export const dynamic = "force-dynamic";

export default async function PageServicesAdmin() {
  const services = await prisma.service.findMany({ orderBy: [{ trade: "asc" }, { position: "asc" }] });
  return (
    <>
      <TitrePage titre="Services" sous="Chaque prestation a sa propre page publique, indexée par Google." />
      <EditeurServices services={services as unknown as ServiceItem[]} />
    </>
  );
}
