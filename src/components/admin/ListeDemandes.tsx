"use client";
import { useState } from "react";
import { REQUEST_STATUSES, STATUS_LABELS, problemLabel } from "@/lib/constants";
import { Pastille, Vide } from "./Ui";
import { formatDateTime, tradeLabel, parseList } from "@/lib/utils";

export type Demande = {
  id: string;
  reference: string;
  trade: string;
  status: string;
  createdAt: string;
  address: string;
  city: string;
  internalNote: string | null;
  photos: string;
  client: { name: string; phone: string; email: string | null };
  service: { title: string } | null;
  // intervention
  problem?: string;
  urgency?: string;
  description?: string | null;
  answers?: string;
  // devis
  need?: string;
  budget?: string | null;
};

/**
 * Liste commune aux demandes d'intervention et aux devis : meme cycle de vie,
 * memes actions. `endpoint` designe la route API a appeler.
 */
export function ListeDemandes({ demandes, endpoint }: { demandes: Demande[]; endpoint: "interventions" | "devis" }) {
  const [items, setItems] = useState(demandes);
  const [filtre, setFiltre] = useState<string>("ACTIVES");
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [erreur, setErreur] = useState("");

  const visibles = items.filter((d) =>
    filtre === "ACTIVES" ? !["ARCHIVE", "TERMINE", "REFUSE"].includes(d.status) : filtre === "TOUTES" ? true : d.status === filtre,
  );

  async function majDemande(id: string, patch: Record<string, unknown>) {
    setErreur("");
    const precedent = items;
    setItems((liste) => liste.map((d) => (d.id === id ? { ...d, ...patch } as Demande : d)));
    try {
      const reponse = await fetch(`/api/${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await reponse.json();
      if (!json.ok) { setItems(precedent); setErreur(json.message ?? "Modification refusée."); }
    } catch {
      setItems(precedent);
      setErreur("Modification impossible. Vérifiez votre connexion.");
    }
  }

  async function supprimer(id: string) {
    if (!confirm("Supprimer définitivement cette demande ? Cette action est irréversible.")) return;
    const precedent = items;
    setItems((liste) => liste.filter((d) => d.id !== id));
    const reponse = await fetch(`/api/${endpoint}/${id}`, { method: "DELETE" });
    if (!reponse.ok) { setItems(precedent); setErreur("Suppression impossible."); }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {["ACTIVES", "TOUTES", ...REQUEST_STATUSES].map((cle) => (
          <button
            key={cle}
            type="button"
            onClick={() => setFiltre(cle)}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${filtre === cle ? "border-cuivre bg-cuivre/10 text-cuivre-clair" : "border-white/12 text-fumee hover:border-white/30"}`}
          >
            {cle === "ACTIVES" ? "À traiter" : cle === "TOUTES" ? "Toutes" : STATUS_LABELS[cle as keyof typeof STATUS_LABELS]}
          </button>
        ))}
      </div>

      {erreur && <p role="alert" className="mb-4 rounded-xl border border-alerte/40 bg-alerte/10 px-4 py-3 text-sm">{erreur}</p>}

      {visibles.length === 0 ? (
        <Vide texte="Aucune demande dans cette vue." />
      ) : (
        <ul className="space-y-3">
          {visibles.map((d) => {
            const deplie = ouvert === d.id;
            const photos = parseList(d.photos);
            return (
              <li key={d.id} className="verre-clair overflow-hidden">
                <button type="button" onClick={() => setOuvert(deplie ? null : d.id)} className="flex w-full items-start justify-between gap-4 p-4 text-left" aria-expanded={deplie}>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-fumee">{d.reference}</span>
                      <Pastille statut={d.status} />
                      {d.urgency === "URGENT" && <span className="badge border-alerte/50 text-alerte">Urgent</span>}
                    </p>
                    <p className="titre mt-1.5 truncate text-lg">
                      {d.client.name} — {d.problem ? problemLabel(d.trade, d.problem) : d.service?.title ?? tradeLabel(d.trade)}
                    </p>
                    <p className="mt-1 truncate text-sm text-fumee">{d.city} · {formatDateTime(d.createdAt)}</p>
                  </div>
                  <span className="shrink-0 text-fumee">{deplie ? "−" : "+"}</span>
                </button>

                {deplie && (
                  <div className="space-y-4 border-t border-white/8 p-4">
                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      <p><span className="text-fumee">Téléphone : </span><a href={`tel:${d.client.phone}`} className="text-patine-clair hover:underline">{d.client.phone}</a></p>
                      {d.client.email && <p><span className="text-fumee">E-mail : </span><a href={`mailto:${d.client.email}`} className="hover:underline">{d.client.email}</a></p>}
                      <p className="sm:col-span-2"><span className="text-fumee">Adresse : </span>{d.address}, {d.city}</p>
                      {d.budget && <p><span className="text-fumee">Budget : </span>{d.budget}</p>}
                    </div>

                    {(d.description || d.need) && (
                      <p className="rounded-xl bg-white/4 p-4 text-sm leading-relaxed">{d.description || d.need}</p>
                    )}

                    {parseList<{ label: string; value: string }>(d.answers ?? "[]").length > 0 && (
                      <dl className="rounded-xl bg-white/4 p-4 text-sm">
                        {parseList<{ label: string; value: string }>(d.answers ?? "[]").map((r) => (
                          <div key={r.label} className="flex justify-between gap-4 py-1">
                            <dt className="text-fumee">{r.label}</dt>
                            <dd>{r.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {photos.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {photos.map((url) => (
                          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt="Photo envoyée par le client" className="h-24 w-24 rounded-lg border border-white/10 object-cover" />
                          </a>
                        ))}
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
                      <div>
                        <label className="mb-1.5 block text-xs text-fumee" htmlFor={`statut-${d.id}`}>Statut</label>
                        <select id={`statut-${d.id}`} className="champ" value={d.status} onChange={(e) => void majDemande(d.id, { status: e.target.value })}>
                          {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs text-fumee" htmlFor={`note-${d.id}`}>Note interne (invisible pour le client)</label>
                        <textarea
                          id={`note-${d.id}`}
                          className="champ"
                          rows={2}
                          defaultValue={d.internalNote ?? ""}
                          onBlur={(e) => { if (e.target.value !== (d.internalNote ?? "")) void majDemande(d.id, { internalNote: e.target.value }); }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <a href={`tel:${d.client.phone}`} className="bouton bouton-secondaire !py-2 text-xs">Appeler</a>
                      <a href={`https://wa.me/${d.client.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="bouton bouton-secondaire !py-2 text-xs">WhatsApp</a>
                      <button type="button" onClick={() => void supprimer(d.id)} className="text-xs text-alerte hover:underline">Supprimer</button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
