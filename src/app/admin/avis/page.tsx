import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { ListeAvis, type AvisItem } from "@/components/admin/ListeAvis";

export const dynamic = "force-dynamic";

export default async function PageAvisAdmin() {
  const avis = await prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const donnees = avis.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })) as unknown as AvisItem[];

  return (
    <>
      <TitrePage titre="Avis" sous="Rien n'apparaît sur le site tant que vous n'avez pas coché « Publié »." />
      <ListeAvis avis={donnees} />
    </>
  );
}
