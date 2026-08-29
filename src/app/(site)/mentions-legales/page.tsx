import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Mentions légales", robots: { index: false } };

export default async function PageMentions() {
  const s = await getSettings();
  return (
    <div className="px-5 py-14">
      <div className="mx-auto max-w-3xl space-y-6 text-sm leading-relaxed text-fumee">
        <h1 className="titre text-4xl text-craie">Mentions légales</h1>
        <p className="rounded-xl border border-cuivre/30 bg-cuivre/8 p-4 text-craie">
          Texte de démonstration. Remplacez-le par vos informations réelles avant la mise en ligne
          (raison sociale, immatriculation, assurance, hébergeur, TVA).
        </p>
        <section>
          <h2 className="titre text-xl text-craie">Éditeur</h2>
          <p className="mt-2">{s.legalName} — {s.addressLine}. Téléphone : {s.phone}. E-mail : {s.email}.</p>
        </section>
        <section>
          <h2 className="titre text-xl text-craie">Hébergement</h2>
          <p className="mt-2">À compléter : nom, adresse et téléphone de votre hébergeur.</p>
        </section>
        <section>
          <h2 className="titre text-xl text-craie">Données personnelles</h2>
          <p className="mt-2">
            Les informations transmises via les formulaires servent uniquement à traiter votre demande.
            Elles ne sont ni vendues ni transmises à des tiers. Vous pouvez demander leur suppression
            en écrivant à {s.email}.
          </p>
        </section>
        <section>
          <h2 className="titre text-xl text-craie">Cookies</h2>
          <p className="mt-2">
            Ce site ne dépose qu&apos;un cookie technique, uniquement lors d&apos;une connexion à l&apos;espace
            propriétaire. Aucun traceur publicitaire n&apos;est utilisé.
          </p>
        </section>
      </div>
    </div>
  );
}
