import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { FormulaireContact } from "@/components/FormulaireContact";
import { IconeTelephone, IconeWhatsapp, IconeHorloge, IconePin } from "@/components/Icones";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description: "Téléphone, WhatsApp, e-mail et formulaire de contact. Zone d'intervention et horaires.",
};

export default async function PageContact() {
  const s = await getSettings();
  const tel = `tel:${s.phone.replace(/\s/g, "")}`;

  return (
    <div className="px-5 py-14">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">Contact</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">Parlons de votre installation</h1>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-4">
            <a href={tel} className="verre flex items-center gap-4 p-5 transition hover:border-cuivre/40">
              <IconeTelephone className="h-6 w-6 text-cuivre" />
              <span>
                <span className="block text-xs text-fumee">Téléphone — le plus rapide</span>
                <span className="titre text-xl">{s.phone}</span>
              </span>
            </a>

            <a href={whatsappLink(s.whatsapp, "Bonjour,")} target="_blank" rel="noopener noreferrer" className="verre flex items-center gap-4 p-5 transition hover:border-patine/40">
              <IconeWhatsapp className="h-6 w-6 text-patine" />
              <span>
                <span className="block text-xs text-fumee">WhatsApp — envoyez une photo</span>
                <span className="titre text-xl">{s.whatsapp}</span>
              </span>
            </a>

            <a href={`mailto:${s.email}`} className="verre flex items-center gap-4 p-5 transition hover:border-white/25">
              <span className="grid h-6 w-6 place-items-center text-craie">@</span>
              <span>
                <span className="block text-xs text-fumee">E-mail</span>
                <span className="text-lg">{s.email}</span>
              </span>
            </a>

            <div className="verre-clair space-y-3 p-5 text-sm">
              <p className="flex items-start gap-3"><IconeHorloge className="mt-0.5 h-5 w-5 shrink-0 text-cuivre" />{s.hours}</p>
              <p className="flex items-start gap-3"><IconePin className="mt-0.5 h-5 w-5 shrink-0 text-patine" />{s.zones.join(" · ")}</p>
              <p className="text-fumee">{s.addressLine}</p>
            </div>

            {s.mapEmbedUrl && (
              <iframe
                src={s.mapEmbedUrl}
                title="Zone d'intervention"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full rounded-2xl border border-white/10"
              />
            )}
          </div>

          <FormulaireContact />
        </div>
      </div>
    </div>
  );
}
