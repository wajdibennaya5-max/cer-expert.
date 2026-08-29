"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconeEclair, IconeTelephone } from "./Icones";

const liens = [
  { href: "/services", label: "Services" },
  { href: "/diagnostic", label: "Diagnostic" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/rendez-vous", label: "Rendez-vous" },
  { href: "/contact", label: "Contact" },
];

export function Header({ businessName, phone }: { businessName: string; phone: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const chemin = usePathname();

  useEffect(() => setOuvert(false), [chemin]);
  useEffect(() => {
    const onScroll = () => setDefile(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = ouvert ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [ouvert]);

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        defile || ouvert ? "border-b border-white/10 bg-nuit/85 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${businessName} — accueil`}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cuivre to-patine text-nuit">
            <IconeEclair className="h-4.5 w-4.5" />
          </span>
          <span className="titre text-lg leading-none">{businessName}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          {liens.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className={`rounded-full px-3.5 py-2 text-sm transition-colors ${
                chemin.startsWith(lien.href) ? "text-patine-clair" : "text-fumee hover:text-craie"
              }`}
            >
              {lien.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="bouton bouton-secondaire hidden !px-4 !py-2 text-sm sm:inline-flex">
            <IconeTelephone className="h-4 w-4" /> {phone}
          </a>
          <Link href="/devis" className="bouton bouton-primaire !px-4 !py-2 text-sm max-md:hidden">
            Devis gratuit
          </Link>
          <button
            type="button"
            onClick={() => setOuvert((v) => !v)}
            className="grid h-11 w-11 place-items-center rounded-xl border border-white/12 md:hidden"
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          >
            <span className="relative block h-3.5 w-5">
              <span className={`absolute left-0 h-px w-full bg-craie transition-all ${ouvert ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-px w-full bg-craie transition-opacity ${ouvert ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-px w-full bg-craie transition-all ${ouvert ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      {ouvert && (
        <div id="menu-mobile" className="border-t border-white/10 bg-nuit/95 px-5 pb-8 pt-4 md:hidden">
          <nav className="flex flex-col" aria-label="Navigation mobile">
            {liens.map((lien) => (
              <Link key={lien.href} href={lien.href} className="border-b border-white/6 py-4 text-lg">
                {lien.label}
              </Link>
            ))}
          </nav>
          <Link href="/devis" className="bouton bouton-primaire mt-6 w-full">
            Demander un devis gratuit
          </Link>
        </div>
      )}
    </header>
  );
}
