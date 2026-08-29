"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Champ, Zone, Piege, BandeauErreur } from "./Champs";

type Option = { id: string; title: string; trade: string };
type Jour = { date: string; label: string; slots: { slot: string; libre: boolean }[] };

export function FormulaireRdv({ services }: { services: Option[] }) {
  const [jours, setJours] = useState<Jour[]>([]);
  const [chargement, setChargement] = useState(true);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [valeurs, setValeurs] = useState({ name: "", phone: "", email: "", address: "", city: "", description: "" });
  const [piege, setPiege] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [reference, setReference] = useState("");

  useEffect(() => {
    fetch("/api/rendez-vous/creneaux")
      .then((r) => r.json())
      .then((json) => { if (json.ok) { setJours(json.data.jours); setDate(json.data.jours[0]?.date ?? ""); } })
      .catch(() => setMessage("Impossible de charger le calendrier. Appelez-nous pour fixer un rendez-vous."))
      .finally(() => setChargement(false));
  }, []);

  const champ = (cle: keyof typeof valeurs) => ({
    value: valeurs[cle],
    erreur: erreurs[cle],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValeurs((v) => ({ ...v, [cle]: e.target.value })),
  });

  const jourActif = jours.find((j) => j.date === date);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !slot) { setMessage("Choisissez d'abord un créneau."); return; }
    setEnvoi(true); setErreurs({}); setMessage("");
    try {
      const reponse = await fetch("/api/rendez-vous", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...valeurs, date, slot, serviceId: serviceId || undefined, website: piege }),
      });
      const json = await reponse.json();
      if (!json.ok) {
        setErreurs(json.errors ?? {});
        setMessage(json.message ?? "Envoi impossible.");
        // Le creneau vient peut-etre d'etre pris : on recharge le calendrier.
        if (reponse.status === 409) {
          const frais = await fetch("/api/rendez-vous/creneaux").then((r) => r.json());
          if (frais.ok) { setJours(frais.data.jours); setSlot(""); }
        }
        return;
      }
      setReference(json.data.reference);
    } catch {
      setMessage("Connexion impossible. Réessayez dans un instant.");
    } finally { setEnvoi(false); }
  }

  if (reference) {
    return (
      <div className="verre mx-auto max-w-2xl p-8 text-center">
        <h2 className="titre text-3xl">Rendez-vous confirmé</h2>
        <p className="mt-4 text-fumee">Le {date} à {slot}. Vous recevrez un rappel la veille.</p>
        <p className="mt-6 rounded-2xl border border-cuivre/30 bg-cuivre/10 px-6 py-4 font-mono text-2xl text-cuivre-clair">{reference}</p>
        <Link href="/" className="bouton bouton-secondaire mt-8">Retour à l&apos;accueil</Link>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="verre mx-auto max-w-2xl space-y-6 p-6 sm:p-8" noValidate>
      <Piege value={piege} onChange={setPiege} />

      <div>
        <p className="mb-3 text-sm text-craie/90">Choisissez un jour</p>
        {chargement ? (
          <p className="text-sm text-fumee">Chargement du calendrier…</p>
        ) : (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            {jours.map((jour) => {
              const dispo = jour.slots.some((s) => s.libre);
              return (
                <button
                  key={jour.date}
                  type="button"
                  disabled={!dispo}
                  onClick={() => { setDate(jour.date); setSlot(""); }}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-center text-xs transition ${
                    date === jour.date ? "border-cuivre bg-cuivre/10" : "border-white/12 hover:border-white/30"
                  } ${dispo ? "" : "opacity-30"}`}
                >
                  <span className="block font-mono">{jour.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {jourActif && (
        <div>
          <p className="mb-3 text-sm text-craie/90">Créneau</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {jourActif.slots.map((c) => (
              <button
                key={c.slot}
                type="button"
                disabled={!c.libre}
                onClick={() => setSlot(c.slot)}
                className={`rounded-xl border py-3 font-mono text-sm transition ${
                  slot === c.slot ? "border-patine bg-patine/12 text-patine-clair" : "border-white/12 hover:border-white/30"
                } ${c.libre ? "" : "cursor-not-allowed opacity-25 line-through"}`}
              >
                {c.slot}
              </button>
            ))}
          </div>
          {jourActif.slots.every((c) => !c.libre) && (
            <p className="mt-3 text-sm text-fumee">Journée complète. Choisissez un autre jour ou appelez-nous.</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="service-rdv" className="mb-1.5 block text-sm text-craie/90">Prestation</label>
        <select id="service-rdv" className="champ" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value="">À déterminer sur place</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Nom" required autoComplete="name" {...champ("name")} />
        <Champ label="Téléphone" required type="tel" inputMode="tel" autoComplete="tel" {...champ("phone")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Adresse" required autoComplete="street-address" {...champ("address")} />
        <Champ label="Ville" required autoComplete="address-level2" {...champ("city")} />
      </div>
      <Zone label="Motif de la visite" maxLength={1000} {...champ("description")} placeholder="Facultatif, mais utile pour préparer le matériel." />

      <BandeauErreur>{message}</BandeauErreur>

      <button type="submit" disabled={envoi || !slot} className="bouton bouton-primaire w-full disabled:opacity-50">
        {envoi ? "Réservation…" : slot ? `Réserver le ${date} à ${slot}` : "Choisissez un créneau"}
      </button>
    </form>
  );
}
