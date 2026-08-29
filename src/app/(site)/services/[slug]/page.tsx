import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { toLines, formatPrice, tradeLabel } from "@/lib/utils";
import { Trace } from "@/components/Trace";
import { CarteService } from "@/components/CarteService";

export const revalidate = 120;

export async function generateStaticParams() {
  const services = await prisma.service.findMany({ where: { published: true }, select: { slug: true } }).catch(() => []);
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } }).catch(() => null);
  if (!service) return { title: "Prestation introuvable" };
  return {
    title: service.seoTitle ?? service.title,
    description: service.seoDescription ?? service.excerpt,
    openGraph: { title: service.title, description: service.excerpt, images: service.imageUrl ? [service.imageUrl] : undefined },
  };
}

export default async function PageService({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    prisma.service.findUnique({ where: { slug } }).catch(() => null),
    getSettings(),
  ]);
  if (!service || !service.published) notFound();

  const proches = await prisma.service
    .findMany({ where: { published: true, trade: service.trade, NOT: { id: service.id } }, take: 3, orderBy: { position: "asc" } })
    .catch(() => []);

  const problemes = toLines(service.problems);
  const avantages = toLines(service.benefits);
  const prix = settings.showPrices ? formatPrice(service.priceFrom, settings.currency) : null;

  return (
    <article className="px-5 py-14">
      <div className="mx-auto max-w-4xl">
        <nav className="font-mono text-xs text-fumee" aria-label="Fil d'Ariane">
          <Link href="/services" className="hover:text-craie">Services</Link>
          <span className="mx-2">/</span>
          <span>{tradeLabel(service.trade)}</span>
        </nav>

        <h1 className="titre mt-5 text-4xl sm:text-5xl">{service.title}</h1>
        <p className="mt-5 text-lg text-fumee">{service.excerpt}</p>
        {prix && <p className="mt-4 font-mono text-cuivre">À partir de {prix}</p>}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={`/diagnostic?metier=${service.trade}`} className="bouton bouton-primaire">Demander une intervention</Link>
          <Link href={`/devis?service=${service.id}`} className="bouton bouton-secondaire">Demander un devis</Link>
        </div>

        {service.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={service.imageUrl} alt="" className="mt-10 aspect-[16/9] w-full rounded-2xl border border-white/8 object-cover" />
        )}

        <Trace className="my-10 h-10 w-full opacity-50" anime={false} />

        <div className="space-y-5 text-base leading-relaxed text-craie/90">
          {service.description.split("\n\n").map((paragraphe, i) => <p key={i}>{paragraphe}</p>)}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {problemes.length > 0 && (
            <section className="verre-clair p-6">
              <h2 className="titre text-lg">Situations concernées</h2>
              <ul className="mt-4 space-y-2 text-sm text-fumee">
                {problemes.map((item) => (
                  <li key={item} className="flex gap-2"><span className="text-cuivre">—</span>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {avantages.length > 0 && (
            <section className="verre-clair p-6">
              <h2 className="titre text-lg">Ce qui est inclus</h2>
              <ul className="mt-4 space-y-2 text-sm text-fumee">
                {avantages.map((item) => (
                  <li key={item} className="flex gap-2"><span className="text-patine">✓</span>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {proches.length > 0 && (
          <section className="mt-14">
            <h2 className="titre text-2xl">Prestations proches</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {proches.map((s) => <CarteService key={s.id} service={s} />)}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
