"use client";
import { useState } from "react";
import { TRADES, type Trade } from "@/lib/constants";
import { Champ, Zone, BandeauErreur } from "@/components/Champs";
import { slugify } from "@/lib/utils";
import { Vide } from "./Ui";

export type ServiceItem = {
  id: string; slug: string; trade: string; title: string; excerpt: string; description: string;
  problems: string; benefits: string; icon: string; imageUrl: string | null;
  priceFrom: number | null; emergency: boolean; published: boolean; position: number;
};

const vierge: Omit<ServiceItem, "id"> = {
  slug: "", trade: "ELECTRICITE", title: "", excerpt: "", description: "",
  problems: "", benefits: "", icon: "bolt", imageUrl: null,
  priceFrom: null, emergency: false, published: true, position: 99,
};

export function EditeurServices({ services }: { services: ServiceItem[] }) {
  const [items, setItems] = useState(services);
  const [edition, setEdition] = useState<(Omit<ServiceItem, "id"> & { id?: string }) | null>(null);
  const [message, setMessage] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [envoi, setEnvoi] = useState(false);

  function modifier<K extends keyof ServiceItem>(cle: K, valeur: ServiceItem[K]) {
    setEdition((e) => (e ? { ...e, [cle]: valeur } : e));
  }

  async function enregistrer() {
    if (!edition) return;
    setEnvoi(true); setMessage(""); setErreurs({});
    const corps = { ...edition, slug: edition.slug || slugify(edition.title) };
    const url = edition.id ? `/api/services/${edition.id}` : "/api/services";
    try {
      const reponse = await fetch(url, {
        method: edition.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      const json = await reponse.json();
      if (!json.ok) { setErreurs(json.errors ?? {}); setMessage(json.message ?? "Enregistrement impossible."); return; }
      setItems((l) => (edition.id ? l.map((s) => (s.id === json.data.id ? json.data : s)) : [...l, json.data]));
      setEdition(null);
    } catch {
      setMessage("Enregistrement impossible. Vérifiez votre connexion.");
    } finally { setEnvoi(false); }
  }

  async function supprimer(id: string) {
    if (!confirm("Supprimer cette prestation du site ?")) return;
    const precedent = items;
    setItems((l) => l.filter((s) => s.id !== id));
    const reponse = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (!reponse.ok) { setItems(precedent); setMessage("Suppression impossible."); }
  }

  if (edition) {
    return (
      <div className="verre max-w-2xl space-y-5 p-6">
        <h2 className="titre text-xl">{edition.id ? "Modifier la prestation" : "Nouvelle prestation"}</h2>

        <div>
          <label className="mb-1.5 block text-sm text-craie/90" htmlFor="metier">Métier</label>
          <select id="metier" className="champ" value={edition.trade} onChange={(e) => modifier("trade", e.target.value as Trade)}>
            {(Object.keys(TRADES) as Trade[]).map((cle) => <option key={cle} value={cle}>{TRADES[cle].label}</option>)}
          </select>
        </div>

        <Champ label="Titre" required value={edition.title} erreur={erreurs.title}
          onChange={(e) => { modifier("title", e.target.value); if (!edition.id) modifier("slug", slugify(e.target.value)); }} />
        <Champ label="Adresse de la page" value={edition.slug} erreur={erreurs.slug} aide="Apparaît dans l'URL : /services/mon-adresse"
          onChange={(e) => modifier("slug", slugify(e.target.value))} />
        <Champ label="Résumé (une phrase)" required value={edition.excerpt} erreur={erreurs.excerpt} onChange={(e) => modifier("excerpt", e.target.value)} />
        <Zone label="Description complète" required rows={6} value={edition.description} erreur={erreurs.description}
          aide="Laissez une ligne vide entre deux paragraphes." onChange={(e) => modifier("description", e.target.value)} />
        <Zone label="Situations concernées" rows={4} value={edition.problems} aide="Une par ligne." onChange={(e) => modifier("problems", e.target.value)} />
        <Zone label="Ce qui est inclus" rows={4} value={edition.benefits} aide="Une par ligne." onChange={(e) => modifier("benefits", e.target.value)} />
        <Champ label="Adresse de l'image" value={edition.imageUrl ?? ""} aide="Collez ici l'adresse d'une photo, ou laissez vide."
          onChange={(e) => modifier("imageUrl", e.target.value || null)} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Champ label="Prix indicatif (en centimes)" type="number" value={edition.priceFrom ?? ""}
            aide="12000 = 120,00. Affiché seulement si les prix sont activés."
            onChange={(e) => modifier("priceFrom", e.target.value ? Number(e.target.value) : null)} />
          <Champ label="Ordre d'affichage" type="number" value={edition.position} onChange={(e) => modifier("position", Number(e.target.value))} />
        </div>

        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={edition.published} onChange={(e) => modifier("published", e.target.checked)} className="h-4 w-4 accent-cuivre" />
            Visible sur le site
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={edition.emergency} onChange={(e) => modifier("emergency", e.target.checked)} className="h-4 w-4 accent-cuivre" />
            Prestation d&apos;urgence
          </label>
        </div>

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
      <button type="button" onClick={() => setEdition({ ...vierge })} className="bouton bouton-primaire mb-6">Ajouter une prestation</button>
      {message && <p role="alert" className="mb-4 text-sm text-alerte">{message}</p>}

      {items.length === 0 ? (
        <Vide texte="Aucune prestation. Ajoutez la première pour qu'elle apparaisse sur le site." />
      ) : (
        <ul className="space-y-2">
          {items.map((s) => (
            <li key={s.id} className="verre-clair flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="titre truncate text-base">{s.title}</p>
                <p className="truncate text-xs text-fumee">
                  {TRADES[s.trade as Trade]?.label} · /services/{s.slug} {s.published ? "" : "· masquée"}
                </p>
              </div>
              <div className="flex gap-4 text-xs">
                <button type="button" onClick={() => setEdition(s)} className="text-patine-clair hover:underline">Modifier</button>
                <button type="button" onClick={() => void supprimer(s.id)} className="text-alerte hover:underline">Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
