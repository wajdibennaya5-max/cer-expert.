"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const entrees = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/demandes", label: "Demandes d'intervention" },
  { href: "/admin/devis", label: "Demandes de devis" },
  { href: "/admin/rendez-vous", label: "Rendez-vous" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/realisations", label: "Réalisations" },
  { href: "/admin/avis", label: "Avis" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/parametres", label: "Paramètres du site" },
  { href: "/admin/profil", label: "Mon compte" },
];

export function MenuAdmin({ nom, enseigne }: { nom: string; enseigne: string }) {
  const chemin = usePathname();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);

  async function deconnecter() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 lg:hidden">
        <span className="titre">{enseigne}</span>
        <button type="button" onClick={() => setOuvert((v) => !v)} className="rounded-lg border border-white/15 px-3 py-2 text-sm" aria-expanded={ouvert}>
          {ouvert ? "Fermer" : "Menu"}
        </button>
      </div>

      <aside className={`${ouvert ? "block" : "hidden"} border-b border-white/10 bg-ardoise/50 p-5 lg:sticky lg:top-0 lg:block lg:h-screen lg:border-b-0 lg:border-r`}>
        <div className="hidden lg:block">
          <p className="titre text-lg">{enseigne}</p>
          <p className="mt-1 font-mono text-xs text-fumee">Espace propriétaire</p>
        </div>

        <nav className="mt-6 flex flex-col gap-1" aria-label="Administration">
          {entrees.map((entree) => {
            const actif = entree.href === "/admin" ? chemin === "/admin" : chemin.startsWith(entree.href);
            return (
              <Link
                key={entree.href}
                href={entree.href}
                onClick={() => setOuvert(false)}
                className={`rounded-lg px-3 py-2.5 text-sm transition ${actif ? "bg-cuivre/12 text-cuivre-clair" : "text-fumee hover:bg-white/5 hover:text-craie"}`}
              >
                {entree.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-white/10 pt-4 text-sm">
          <p className="text-fumee">Connecté&nbsp;: {nom}</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/" className="text-xs text-fumee hover:text-craie">Voir le site public →</Link>
            <button type="button" onClick={() => void deconnecter()} className="text-left text-xs text-alerte hover:underline">
              Se déconnecter
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
