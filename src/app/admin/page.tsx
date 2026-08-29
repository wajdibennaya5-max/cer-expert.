import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Carte, Pastille, TitrePage } from "@/components/admin/Ui";
import { formatDateTime } from "@/lib/utils";
import { problemLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function TableauDeBord() {
  const session = await getSession();
  const aujourdhui = new Date().toISOString().slice(0, 10);

  const [nouvelles, enCours, urgentes, devis, rdvJour, realisations, messages, dernieres] = await Promise.all([
    prisma.intervention.count({ where: { status: "NOUVEAU" } }),
    prisma.intervention.count({ where: { status: "EN_COURS" } }),
    prisma.intervention.count({ where: { urgency: "URGENT", status: { in: ["NOUVEAU", "EN_COURS"] } } }),
    prisma.quote.count({ where: { status: "NOUVEAU" } }),
    prisma.booking.count({ where: { date: aujourdhui } }),
    prisma.project.count({ where: { published: true } }),
    prisma.message.count({ where: { read: false, archived: false } }),
    prisma.intervention.findMany({ include: { client: true }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  return (
    <>
      <TitrePage
        titre={`Bonjour ${session?.name ?? ""}`}
        sous="Voici l'état de votre activité aujourd'hui."
        action={<Link href="/" className="bouton bouton-secondaire !py-2 text-sm">Voir le site</Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Carte titre="Nouvelles demandes" valeur={nouvelles} href="/admin/demandes" ton={nouvelles > 0 ? "positif" : "neutre"} />
        <Carte titre="Urgences en cours" valeur={urgentes} href="/admin/demandes" ton={urgentes > 0 ? "alerte" : "neutre"} />
        <Carte titre="Interventions en cours" valeur={enCours} href="/admin/demandes" />
        <Carte titre="Devis à traiter" valeur={devis} href="/admin/devis" />
        <Carte titre="Rendez-vous aujourd'hui" valeur={rdvJour} href="/admin/rendez-vous" />
        <Carte titre="Messages non lus" valeur={messages} href="/admin/messages" />
        <Carte titre="Réalisations publiées" valeur={realisations} href="/admin/realisations" />
        <Carte titre="Fiches clients" valeur={await prisma.client.count()} href="/admin/clients" />
      </div>

      <section className="mt-10">
        <h2 className="titre text-xl">Dernières demandes</h2>
        {dernieres.length === 0 ? (
          <p className="verre-clair mt-4 p-6 text-sm text-fumee">
            Aucune demande pour l&apos;instant. Elles apparaîtront ici dès qu&apos;un client utilisera le diagnostic en ligne.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {dernieres.map((d) => (
              <li key={d.id} className="verre-clair flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2">
                    <span className="font-mono text-xs text-fumee">{d.reference}</span>
                    <Pastille statut={d.status} />
                  </p>
                  <p className="titre mt-1 truncate text-base">{d.client.name} — {problemLabel(d.trade, d.problem)}</p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-fumee">{formatDateTime(d.createdAt)}</span>
                  <a href={`tel:${d.client.phone}`} className="text-patine-clair hover:underline">{d.client.phone}</a>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/demandes" className="mt-4 inline-block text-sm text-fumee hover:text-craie">Toutes les demandes →</Link>
      </section>
    </>
  );
}
