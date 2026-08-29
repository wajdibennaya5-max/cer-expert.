import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { EditeurRealisations, type ProjetItem } from "@/components/admin/EditeurRealisations";

export const dynamic = "force-dynamic";

export default async function PageRealisationsAdmin() {
  const projets = await prisma.project.findMany({ orderBy: { position: "asc" } });
  return (
    <>
      <TitrePage titre="Réalisations" sous="Une photo avant et une photo après activent le curseur comparatif sur le site." />
      <EditeurRealisations projets={projets as unknown as ProjetItem[]} />
    </>
  );
}
