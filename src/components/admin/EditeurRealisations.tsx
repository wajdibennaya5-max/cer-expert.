"use client";
import { useState } from "react";
import { TRADES, type Trade } from "@/lib/constants";
import { Champ, Zone, BandeauErreur } from "@/components/Champs";
import { UploadPhotos } from "@/components/UploadPhotos";
import { slugify, parseList } from "@/lib/utils";
import { Vide } from "./Ui";

export type ProjetItem = {
  id: string; slug: string; title: string; trade: string; summary: string; description: string;
  city: string; durationDays: number | null; servicesDone: string;
  coverUrl: string | null; beforeUrl: string | null; afterUrl: string | null;
  gallery: string; published: boolean; position: number;
};

type Brouillon = {
  id?: string; slug: string; title: string; trade: string; summary: string; description: string;
  city: string; durationDays: number | null; servicesDone: string[];
  coverUrl: string | null; beforeUrl: string | null; afterUrl: string | null;
  gallery: string[]; published: boolean; position: number;
};

const vierge: Brouillon = {
  slug: "", title: "", trade: "ELECTRICITE", summary: "", description: "", city: "",
  durationDays: null, servicesDone: [], coverUrl: null, beforeUrl: null, afterUrl: null,
  gallery: [], published: true, position: 99,
};

export function EditeurRealisations({ projets }: { projets: ProjetItem[] }) {
  const [items, setItems] = useState(projets);
  const [edition, setEdition] = useState<Brouillon | null>(null);
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  function ouvrir(projet: ProjetItem) {
    setEdition({
      ...projet,
      servicesDone: parseList(projet.servicesDone),
      gallery: parseList(projet.gallery),
    });
  }

  function modifier<K extends keyof Brouillon>(cle: K, valeur: Brouillon[K]) {
    setEdition((e) => (e ? { ...e, [cle]: valeur } : e));
  }

  async function enregistrer() {
    if (!edition) return;
    setEnvoi(true); setMessage("");
    const corps = { ...edition, slug: edition.slug || slugify(edition.title) };
    try {
      const reponse = await fetch(edition.id ? `/api/realisations/${edition.id}` : "/api/realisations", {
        method: edition.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      const json = await reponse.json();
      if (!json.ok) { setMessage(json.message ?? "Enregistrement impossible."); return; }
      setItems((l) => (edition.id ? l.map((p) => (p.id === json.data.id ? json.data : p)) : [...l, json.data]));
      setEdition(null);
    } catch {
      setMessage("Enregistrement impossible.");
    } finally { setEnvoi(false); }
  }

  async function supprimer(id: string) {
    if (!confirm("Supprimer cette réalisation ?")) return;
    const precedent = items;
    setItems((l) => l.filter((p) => p.id !== id));
    const reponse = await fetch(`/api/realisations/${id}`, { method: "DELETE" });
    if (!reponse.ok) { setItems(precedent); setMessage("Suppression impossible."); }
  }

  if (edition) {
    return (
      <div className="verre max-w-2xl space-y-5 p-6">
        <h2 className="titre text-xl">{edition.id ? "Modifier la réalisation" : "Nouvelle réalisation"}</h2>

        <div>
          <label className="mb-1.5 block text-sm text-craie/90" htmlFor="metier-projet">Métier</label>
          <select id="metier-projet" className="champ" value={edition.trade} onChange={(e) => modifier("trade", e.target.value as Trade)}>
            {(Object.keys(TRADES) as Trade[]).map((cle) => <option key={cle} value={cle}>{TRADES[cle].label}</option>)}
          </select>
        </div>

        <Champ label="Titre du chantier" required value={edition.title}
          onChange={(e) => { modifier("title", e.target.value); if (!edition.id) modifier("slug", slugify(e.target.value)); }} />
        <Champ label="Ville" required value={edition.city} onChange={(e) => modifier("city", e.target.value)} />
        <Champ label="Résumé (une phrase)" required value={edition.summary} onChange={(e) => modifier("summary", e.target.value)} />
        <Zone label="Description" rows={5} value={edition.description} onChange={(e) => modifier("description", e.target.value)} />
        <Champ label="Durée (jours)" type="number" value={edition.durationDays ?? ""}
          onChange={(e) => modifier("durationDays", e.target.value ? Number(e.target.value) : null)} />
        <Champ label="Prestations réalisées" value={edition.servicesDone.join(", ")} aide="Séparées par des virgules."
          onChange={(e) => modifier("servicesDone", e.target.value.split(",").map((v) => v.trim()).filter(Boolean))} />

        <div className="space-y-4 rounded-xl border border-white/10 p-4">
          <p className="text-sm text-craie/90">Photo principale</p>
          <UploadPhotos urls={edition.coverUrl ? [edition.coverUrl] : []} onChange={(urls) => modifier("coverUrl", urls[0] ?? null)} />
          <p className="text-sm text-craie/90">Photo « avant »</p>
          <UploadPhotos urls={edition.beforeUrl ? [edition.beforeUrl] : []} onChange={(urls) => modifier("beforeUrl", urls[0] ?? null)} />
          <p className="text-sm text-craie/90">Photo « après »</p>
          <UploadPhotos urls={edition.afterUrl ? [edition.afterUrl] : []} onChange={(urls) => modifier("afterUrl", urls[0] ?? null)} />
          <p className="text-xs text-fumee">Les deux dernières photos alimentent le curseur avant/après de la galerie.</p>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={edition.published} onChange={(e) => modifier("published", e.target.checked)} className="h-4 w-4 accent-cuivre" />
          Visible sur le site
        </label>

        <BandeauErreur>{message}</BandeauErreur>

        <div className="flex gap-3">
          <button type="button" onClick={() => void enregistrer()} disabled={envoi} className="bouton bouton-primaire disabled:opacity-60">
            {envoi ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button type="button" onClick={() => setEdition(null)} className="bouton bouton-secondaire">Annuler</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button type="button" onClick={() => setEdition({ ...vierge })} className="bouton bouton-primaire mb-6">Ajouter une réalisation</button>
      {message && <p role="alert" className="mb-4 text-sm text-alerte">{message}</p>}

      {items.length === 0 ? (
        <Vide texte="Aucune réalisation. Ajoutez vos plus beaux chantiers, avec une photo avant et après." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((p) => (
            <li key={p.id} className="verre-clair overflow-hidden">
              {p.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.coverUrl} alt="" className="h-32 w-full object-cover" />
              )}
              <div className="p-4">
                <p className="titre text-base">{p.title}</p>
                <p className="text-xs text-fumee">{p.city} {p.published ? "" : "· masquée"}</p>
                <div className="mt-3 flex gap-4 text-xs">
                  <button type="button" onClick={() => ouvrir(p)} className="text-patine-clair hover:underline">Modifier</button>
                  <button type="button" onClick={() => void supprimer(p.id)} className="text-alerte hover:underline">Supprimer</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
