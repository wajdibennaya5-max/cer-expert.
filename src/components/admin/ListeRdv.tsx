"use client";
import { useState } from "react";
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS } from "@/lib/constants";
import { Vide } from "./Ui";

export type Rdv = {
  id: string;
  reference: string;
  date: string;
  slot: string;
  status: string;
  address: string;
  city: string;
  description: string | null;
  client: { name: string; phone: string };
  service: { title: string } | null;
};

export function ListeRdv({ rdvs }: { rdvs: Rdv[] }) {
  const [items, setItems] = useState(rdvs);
  const [erreur, setErreur] = useState("");
  const aujourdhui = new Date().toISOString().slice(0, 10);

  async function changerStatut(id: string, status: string) {
    const precedent = items;
    setItems((l) => l.map((r) => (r.id === id ? { ...r, status } : r)));
    const reponse = await fetch(`/api/rendez-vous/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!reponse.ok) { setItems(precedent); setErreur("Modification impossible."); }
  }

  async function annuler(id: string) {
    if (!confirm("Annuler ce rendez-vous ? Le créneau redeviendra réservable par un client.")) return;
    const precedent = items;
    setItems((l) => l.filter((r) => r.id !== id));
    const reponse = await fetch(`/api/rendez-vous/${id}`, { method: "DELETE" });
    if (!reponse.ok) { setItems(precedent); setErreur("Annulation impossible."); }
  }

  if (items.length === 0) return <Vide texte="Aucun rendez-vous réservé pour le moment." />;

  const parJour = items.reduce<Record<string, Rdv[]>>((acc, rdv) => {
    (acc[rdv.date] ??= []).push(rdv);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {erreur && <p role="alert" className="rounded-xl border border-alerte/40 bg-alerte/10 px-4 py-3 text-sm">{erreur}</p>}
      {Object.entries(parJour).map(([date, liste]) => (
        <section key={date}>
          <h2 className="titre text-lg">
            {new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${date}T00:00:00`))}
            {date === aujourdhui && <span className="badge ml-3 border-cuivre/50 text-cuivre">Aujourd&apos;hui</span>}
          </h2>
          <ul className="mt-3 space-y-2">
            {liste.map((rdv) => (
              <li key={rdv.id} className="verre-clair flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="font-mono text-sm text-cuivre">{rdv.slot}</p>
                  <p className="titre truncate text-base">{rdv.client.name} — {rdv.service?.title ?? "À déterminer"}</p>
                  <p className="truncate text-sm text-fumee">{rdv.address}, {rdv.city}</p>
                  {rdv.description && <p className="mt-1 text-sm text-fumee">{rdv.description}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <a href={`tel:${rdv.client.phone}`} className="text-sm text-patine-clair hover:underline">{rdv.client.phone}</a>
                  <select className="champ !min-h-0 !w-auto !py-2 text-xs" value={rdv.status} onChange={(e) => void changerStatut(rdv.id, e.target.value)}>
                    {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</option>)}
                  </select>
                  <button type="button" onClick={() => void annuler(rdv.id)} className="text-xs text-alerte hover:underline">Annuler</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
