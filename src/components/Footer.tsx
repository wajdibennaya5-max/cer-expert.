import Link from "next/link";
import type { SiteSettings } from "@/config/site";
import { Trace } from "./Trace";
import { IconeTelephone, IconeWhatsapp, IconePin } from "./Icones";
import { whatsappLink } from "@/lib/utils";

export function Footer({ settings }: { settings: SiteSettings }) {
  const annee = new Date().getFullYear();
  return (
    <footer className="no-print mt-24 border-t border-white/8 bg-ardoise/40">
      <Trace className="h-[40px] w-full opacity-40" anime={false} />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="titre text-xl">{settings.businessName}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-fumee">{settings.tagline}</p>
          <p className="mt-4 font-mono text-xs text-fumee">{settings.hours}</p>
        </div>

        <nav aria-label="Prestations">
          <p className="eyebrow">Prestations</p>
          <ul className="mt-4 space-y-2.5 text-sm text-fumee">
            <li><Link href="/services?metier=ELECTRICITE" className="hover:text-craie">Électricité</Link></li>
            <li><Link href="/services?metier=PLOMBERIE" className="hover:text-craie">Plomberie</Link></li>
            <li><Link href="/diagnostic" className="hover:text-craie">Dépannage d&apos;urgence</Link></li>
            <li><Link href="/devis" className="hover:text-craie">Devis gratuit</Link></li>
            <li><Link href="/realisations" className="hover:text-craie">Réalisations</Link></li>
          </ul>
        </nav>

        <div>
          <p className="eyebrow">Zone couverte</p>
          <p className="mt-4 flex items-start gap-2 text-sm text-fumee">
            <IconePin className="mt-0.5 h-4 w-4 shrink-0 text-patine" />
            <span>{settings.zones.join(" · ")}</span>
          </p>
          <p className="mt-3 text-sm text-fumee">{settings.addressLine}</p>
        </div>

        <div>
          <p className="eyebrow">Contact</p>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-cuivre-clair">
              <IconeTelephone className="h-4 w-4 text-cuivre" /> {settings.phone}
            </a>
            <a
              href={whatsappLink(settings.whatsapp, "Bonjour, j'ai besoin d'une intervention.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-patine-clair"
            >
              <IconeWhatsapp className="h-4 w-4 text-patine" /> WhatsApp
            </a>
            <a href={`mailto:${settings.email}`} className="hover:text-craie">{settings.email}</a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-fumee sm:flex-row sm:items-center sm:justify-between">
          <p>© {annee} {settings.legalName}. Tous droits réservés.</p>
          <div className="flex gap-4">
            <Link href="/mentions-legales" className="hover:text-craie">Mentions légales</Link>
            <Link href="/admin" className="hover:text-craie">Espace propriétaire</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
