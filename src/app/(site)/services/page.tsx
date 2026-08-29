import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { CarteService } from "@/components/CarteService";
import { TRADES, type Trade } from "@/lib/constants";
import { Reveal } from "@/components/Reveal";

export const revalidate = 120;
export const metadata: Metadata = {
  title: "Prestations d'électricité et de plomberie",
  description: "Dépannage, installation, mise aux normes et rénovation. Découvrez le détail de chaque prestation et demandez une intervention en ligne.",
};

export default async function PageServices({ searchParams }: { searchParams: Promise<{ metier?: string }> }) {
  const { metier } = await searchParams;
  const filtre = metier && metier in TRADES ? (metier as Trade) : undefined;

  const services = await prisma.service
    .findMany({ where: { published: true, ...(filtre ? { trade: filtre } : {}) }, orderBy: [{ trade: "asc" }, { position: "asc" }] })
    .catch(() => []);

  const parMetier = (Object.keys(TRADES) as Trade[]).map((cle) => ({
    cle,
    label: TRADES[cle].label,
    items: services.filter((s) => s.trade === cle),
  }));

  return (
    <div className="px-5 py-14">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">Prestations</p>
        <h1 className="titre mt-4 max-w-3xl text-4xl sm:text-5xl">Tout ce que nous savons faire, en détail</h1>
        <p className="mt-5 max-w-2xl text-fumee">
          Chaque fiche indique les situations concernées et ce qui est inclus. Un doute&nbsp;? Le diagnostic guidé
          vous oriente en deux minutes.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/services" className={`bouton !px-4 !py-2 text-sm ${!filtre ? "bouton-primaire" : "bouton-secondaire"}`}>Tout</Link>
          {(Object.keys(TRADES) as Trade[]).map((cle) => (
            <Link key={cle} href={`/services?metier=${cle}`} className={`bouton !px-4 !py-2 text-sm ${filtre === cle ? "bouton-primaire" : "bouton-secondaire"}`}>
              {TRADES[cle].label}
            </Link>
          ))}
        </div>

        {services.length === 0 && (
          <p className="verre mt-10 p-8 text-fumee">
            Aucune prestation publiée pour le moment. Ajoutez-les depuis l&apos;espace propriétaire, rubrique Services.
          </p>
        )}

        {parMetier.map((groupe) =>
          groupe.items.length === 0 ? null : (
            <section key={groupe.cle} className="mt-14" aria-labelledby={`groupe-${groupe.cle}`}>
              <h2 id={`groupe-${groupe.cle}`} className="titre text-2xl">{groupe.label}</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {groupe.items.map((service, i) => (
                  <Reveal key={service.id} delay={i * 40}><CarteService service={service} /></Reveal>
                ))}
              </div>
            </section>
          ),
        )}
      </div>
    </div>
  );
}
