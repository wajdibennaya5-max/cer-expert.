"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconeTelephone, IconeWhatsapp, IconeOutils } from "./Icones";
import { whatsappLink } from "@/lib/utils";

/**
 * Sur mobile : barre d'actions fixe en bas (appeler / WhatsApp / intervention).
 * Sur grand ecran : deux pastilles discretes en bas a droite.
 * Masquee dans l'administration.
 */
export function ActionsFlottantes({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const chemin = usePathname();
  if (chemin.startsWith("/admin")) return null;

  const tel = `tel:${phone.replace(/\s/g, "")}`;
  const wa = whatsappLink(whatsapp, "Bonjour, j'ai besoin d'une intervention.");

  return (
    <>
      <div className="no-print barre-mobile fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-nuit/92 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-3">
          <a href={tel} className="flex flex-col items-center gap-1 py-3 text-xs text-craie">
            <IconeTelephone className="h-5 w-5 text-cuivre" /> Appeler
          </a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 border-x border-white/8 py-3 text-xs text-craie">
            <IconeWhatsapp className="h-5 w-5 text-patine" /> WhatsApp
          </a>
          <Link href="/diagnostic" className="flex flex-col items-center gap-1 py-3 text-xs text-craie">
            <IconeOutils className="h-5 w-5 text-cuivre-clair" /> Intervention
          </Link>
        </div>
      </div>

      <div className="no-print fixed bottom-6 right-6 z-40 hidden flex-col gap-3 md:flex">
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="grid h-12 w-12 place-items-center rounded-full border border-patine/40 bg-ardoise/90 text-patine shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:border-patine"
          aria-label="Écrire sur WhatsApp"
        >
          <IconeWhatsapp className="h-5 w-5" />
        </a>
        <a
          href={tel}
          className="grid h-12 w-12 place-items-center rounded-full border border-cuivre/40 bg-ardoise/90 text-cuivre shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:border-cuivre"
          aria-label="Appeler"
        >
          <IconeTelephone className="h-5 w-5" />
        </a>
      </div>

      {/* Espace pour que la barre mobile ne masque pas le pied de page. */}
      <div className="h-16 md:hidden" aria-hidden="true" />
    </>
  );
}
