import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { FormulaireRdv } from "@/components/FormulaireRdv";

export const metadata: Metadata = {
  title: "Prendre rendez-vous",
  description: "Réservez en ligne un créneau d'intervention. Confirmation immédiate.",
};

export default async function PageRdv() {
  const services = await prisma.service
    .findMany({ where: { published: true }, select: { id: true, title: true, trade: true }, orderBy: { position: "asc" } })
    .catch(() => []);

  return (
    <div className="px-5 py-14">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <p className="eyebrow justify-center">Rendez-vous</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">Choisissez votre créneau</h1>
        <p className="mt-4 text-fumee">Les créneaux affichés sont réellement disponibles. Confirmation immédiate.</p>
      </div>
      <FormulaireRdv services={services} />
    </div>
  );
}
