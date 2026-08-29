import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { ListeDemandes, type Demande } from "@/components/admin/ListeDemandes";

export const dynamic = "force-dynamic";

export default async function PageDemandes() {
  const demandes = await prisma.intervention.findMany({
    include: { client: true, service: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  // Les dates sont serialisees pour traverser la frontiere serveur -> navigateur.
  const donnees = demandes.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() })) as unknown as Demande[];

  return (
    <>
      <TitrePage titre="Demandes d'intervention" sous="Issues du diagnostic en ligne. Dépliez une ligne pour voir le détail et changer le statut." />
      <ListeDemandes demandes={donnees} endpoint="interventions" />
    </>
  );
}
