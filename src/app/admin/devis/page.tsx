import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { ListeDemandes, type Demande } from "@/components/admin/ListeDemandes";

export const dynamic = "force-dynamic";

export default async function PageDevisAdmin() {
  const devis = await prisma.quote.findMany({
    include: { client: true, service: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  const donnees = devis.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() })) as unknown as Demande[];

  return (
    <>
      <TitrePage titre="Demandes de devis" sous="Passez le statut à « Devis envoyé » une fois votre chiffrage transmis." />
      <ListeDemandes demandes={donnees} endpoint="devis" />
    </>
  );
}
