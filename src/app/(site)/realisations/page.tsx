import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { AvantApres } from "@/components/AvantApres";
import { Reveal } from "@/components/Reveal";
import { parseList, tradeLabel } from "@/lib/utils";
import { TRADES, type Trade } from "@/lib/constants";

export const revalidate = 120;
export const metadata: Metadata = {
  title: "Réalisations",
  description: "Chantiers d'électricité et de plomberie réalisés : rénovations, mises aux normes, salles d'eau, tableaux électriques.",
};

export default async function PageRealisations({ searchParams }: { searchParams: Promise<{ metier?: string }> }) {
  const { metier } = await searchParams;
  const filtre = metier && metier in TRADES ? (metier as Trade) : undefined;

  const projets = await prisma.project
    .findMany({ where: { published: true, ...(filtre ? { trade: filtre } : {}) }, orderBy: { position: "asc" } })
    .catch(() => []);

  return (
    <div className="px-5 py-14">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">Galerie</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">Réalisations</h1>
        <p className="mt-5 max-w-2xl text-fumee">Des chantiers terminés, photographiés avant et après.</p>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/realisations" className={`bouton !px-4 !py-2 text-sm ${!filtre ? "bouton-primaire" : "bouton-secondaire"}`}>Tout</Link>
          {(Object.keys(TRADES) as Trade[]).map((cle) => (
            <Link key={cle} href={`/realisations?metier=${cle}`} className={`bouton !px-4 !py-2 text-sm ${filtre === cle ? "bouton-primaire" : "bouton-secondaire"}`}>
              {TRADES[cle].label}
            </Link>
          ))}
        </div>

        {projets.length === 0 && (
          <p className="verre mt-10 p-8 text-fumee">
            Aucune réalisation publiée pour le moment. Ajoutez vos chantiers depuis l&apos;espace propriétaire.
          </p>
        )}

        <div className="mt-12 space-y-16">
          {projets.map((projet, index) => {
            const prestations = parseList(projet.servicesDone);
            return (
              <Reveal key={projet.id}>
                <article id={projet.slug} className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                  <div className={index % 2 ? "lg:order-2" : ""}>
                    {projet.beforeUrl && projet.afterUrl ? (
                      <AvantApres avant={projet.beforeUrl} apres={projet.afterUrl} />
                    ) : projet.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={projet.coverUrl} alt={projet.title} className="aspect-[16/10] w-full rounded-2xl border border-white/8 object-cover" loading="lazy" />
                    ) : null}
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-fumee">
                      {tradeLabel(projet.trade)} · {projet.city}
                      {projet.durationDays ? ` · ${projet.durationDays} j` : ""}
                    </p>
                    <h2 className="titre mt-2 text-2xl sm:text-3xl">{projet.title}</h2>
                    <p className="mt-4 text-fumee">{projet.summary}</p>
                    {projet.description && <p className="mt-4 text-sm leading-relaxed text-fumee">{projet.description}</p>}
                    {prestations.length > 0 && (
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {prestations.map((p) => (
                          <li key={p} className="badge border-white/15 text-fumee">{p}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="verre mt-20 p-8 text-center">
          <h2 className="titre text-2xl">Un projet similaire&nbsp;?</h2>
          <Link href="/devis" className="bouton bouton-primaire mt-6">Demander un devis</Link>
        </div>
      </div>
    </div>
  );
}
