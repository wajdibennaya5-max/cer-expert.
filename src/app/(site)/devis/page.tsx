import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { FormulaireDevis } from "@/components/FormulaireDevis";

export const metadata: Metadata = {
  title: "Demande de devis gratuit",
  description: "Décrivez votre projet d'électricité ou de plomberie et recevez un chiffrage détaillé sous 24 h ouvrées.",
};

export default async function PageDevis({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const services = await prisma.service
    .findMany({ where: { published: true }, select: { id: true, title: true, trade: true }, orderBy: { position: "asc" } })
    .catch(() => []);

  return (
    <div className="px-5 py-14">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <p className="eyebrow justify-center">Devis</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">Un chiffrage clair, sans engagement</h1>
        <p className="mt-4 text-fumee">Plus votre description est précise, plus le devis sera juste du premier coup.</p>
      </div>
      <FormulaireDevis services={services} serviceInitial={service} />
    </div>
  );
}
