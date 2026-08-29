import Link from "next/link";
import type { ReactNode } from "react";
import { STATUS_LABELS, type RequestStatus } from "@/lib/constants";

export function TitrePage({ titre, sous, action }: { titre: string; sous?: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="titre text-3xl">{titre}</h1>
        {sous && <p className="mt-2 text-sm text-fumee">{sous}</p>}
      </div>
      {action}
    </header>
  );
}

export function Carte({ titre, valeur, href, ton = "neutre" }: { titre: string; valeur: number | string; href?: string; ton?: "neutre" | "alerte" | "positif" }) {
  const couleur = ton === "alerte" ? "text-alerte" : ton === "positif" ? "text-patine" : "text-craie";
  const contenu = (
    <div className="verre-clair h-full p-5 transition hover:border-white/20">
      <p className="font-mono text-[0.7rem] uppercase tracking-wider text-fumee">{titre}</p>
      <p className={`titre mt-2 text-3xl ${couleur}`}>{valeur}</p>
    </div>
  );
  return href ? <Link href={href}>{contenu}</Link> : contenu;
}

export function Pastille({ statut }: { statut: string }) {
  const tons: Record<string, string> = {
    NOUVEAU: "border-cuivre/50 text-cuivre",
    EN_COURS: "border-patine/50 text-patine",
    EN_ATTENTE: "border-white/25 text-fumee",
    DEVIS_ENVOYE: "border-patine/50 text-patine-clair",
    ACCEPTE: "border-patine/60 text-patine-clair",
    REFUSE: "border-alerte/50 text-alerte",
    TERMINE: "border-white/20 text-fumee",
    ARCHIVE: "border-white/15 text-fumee/70",
  };
  return <span className={`badge ${tons[statut] ?? "border-white/20 text-fumee"}`}>{STATUS_LABELS[statut as RequestStatus] ?? statut}</span>;
}

export function Vide({ texte }: { texte: string }) {
  return <p className="verre-clair p-8 text-center text-sm text-fumee">{texte}</p>;
}
