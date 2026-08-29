"use client";
import { useState } from "react";
import { Etoiles } from "@/components/Etoiles";
import { Vide } from "./Ui";
import { formatDate } from "@/lib/utils";

export type AvisItem = {
  id: string; author: string; city: string | null; rating: number;
  comment: string; published: boolean; isDemo: boolean; createdAt: string;
};

export function ListeAvis({ avis }: { avis: AvisItem[] }) {
  const [items, setItems] = useState(avis);
  const [erreur, setErreur] = useState("");

  async function basculer(id: string, published: boolean) {
    const precedent = items;
    setItems((l) => l.map((a) => (a.id === id ? { ...a, published } : a)));
    const reponse = await fetch(`/api/avis/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ published }),
    });
    if (!reponse.ok) { setItems(precedent); setErreur("Modification impossible."); }
  }

  async function supprimer(id: string) {
    if (!confirm("Supprimer cet avis définitivement ?")) return;
    const precedent = items;
    setItems((l) => l.filter((a) => a.id !== id));
    const reponse = await fetch(`/api/avis/${id}`, { method: "DELETE" });
    if (!reponse.ok) { setItems(precedent); setErreur("Suppression impossible."); }
  }

  if (items.length === 0) return <Vide texte="Aucun avis pour l'instant." />;

  return (
    <div>
      {erreur && <p role="alert" className="mb-4 rounded-xl border border-alerte/40 bg-alerte/10 px-4 py-3 text-sm">{erreur}</p>}
      <ul className="space-y-3">
        {items.map((a) => (
          <li key={a.id} className="verre-clair p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Etoiles note={a.rating} />
                <span className="text-sm">{a.author}{a.city ? ` — ${a.city}` : ""}</span>
                {a.isDemo && <span className="badge border-white/20 text-fumee">exemple</span>}
              </div>
              <span className="font-mono text-xs text-fumee">{formatDate(a.createdAt)}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-craie/90">{a.comment}</p>
            <div className="mt-4 flex items-center gap-5 text-xs">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={a.published} onChange={(e) => void basculer(a.id, e.target.checked)} className="h-4 w-4 accent-cuivre" />
                Publié sur le site
              </label>
              <button type="button" onClick={() => void supprimer(a.id)} className="text-alerte hover:underline">Supprimer</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
