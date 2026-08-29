import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { ListeRdv, type Rdv } from "@/components/admin/ListeRdv";

export const dynamic = "force-dynamic";

export default async function PageRdvAdmin() {
  const rdvs = await prisma.booking.findMany({
    include: { client: true, service: { select: { title: true } } },
    orderBy: [{ date: "asc" }, { slot: "asc" }],
    take: 200,
  });

  return (
    <>
      <TitrePage
        titre="Rendez-vous"
        sous="Les créneaux et jours travaillés se règlent dans Paramètres du site."
      />
      <ListeRdv rdvs={rdvs as unknown as Rdv[]} />
    </>
  );
}
