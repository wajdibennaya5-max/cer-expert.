"use client";
import { useState } from "react";
import Link from "next/link";
import { TRADES, type Trade } from "@/lib/constants";
import { Champ, Zone, Piege, BandeauErreur } from "./Champs";
import { UploadPhotos } from "./UploadPhotos";

type Option = { id: string; title: string; trade: string };

export function FormulaireDevis({ services, serviceInitial }: { services: Option[]; serviceInitial?: string }) {
  const premier = services.find((s) => s.id === serviceInitial);
  const [trade, setTrade] = useState<Trade>((premier?.trade as Trade) ?? "ELECTRICITE");
  const [serviceId, setServiceId] = useState(serviceInitial ?? "");
  const [valeurs, setValeurs] = useState({ name: "", phone: "", email: "", address: "", city: "", need: "", budget: "", preferredDate: "" });
  const [photos, setPhotos] = useState<string[]>([]);
  const [piege, setPiege] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [reference, setReference] = useState("");

  const champ = (cle: keyof typeof valeurs) => ({
    value: valeurs[cle],
    erreur: erreurs[cle],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValeurs((v) => ({ ...v, [cle]: e.target.value })),
  });

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true); setErreurs({}); setMessage("");
    try {
      const reponse = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...valeurs, trade, serviceId: serviceId || undefined, photos, website: piege }),
      });
      const json = await reponse.json();
      if (!json.ok) { setErreurs(json.errors ?? {}); setMessage(json.message ?? "Envoi impossible."); return; }
      setReference(json.data.reference);
    } catch {
      setMessage("Connexion impossible. Réessayez dans un instant.");
    } finally { setEnvoi(false); }
  }

  if (reference) {
    return (
      <div className="verre mx-auto max-w-2xl p-8 text-center">
        <h2 className="titre text-3xl">Demande de devis reçue</h2>
        <p className="mt-4 text-fumee">Nous revenons vers vous sous 24 h ouvrées avec un chiffrage détaillé.</p>
        <p className="mt-6 rounded-2xl border border-patine/30 bg-patine/10 px-6 py-4 font-mono text-2xl text-patine-clair">{reference}</p>
        <Link href="/" className="bouton bouton-secondaire mt-8">Retour à l&apos;accueil</Link>
      </div>
    );
  }

  const servicesDuMetier = services.filter((s) => s.trade === trade);

  return (
    <form onSubmit={envoyer} className="verre mx-auto max-w-2xl space-y-5 p-6 sm:p-8" noValidate>
      <Piege value={piege} onChange={setPiege} />

      <fieldset>
        <legend className="mb-3 text-sm text-craie/90">Métier concerné</legend>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(TRADES) as Trade[]).map((cle) => (
            <button
              key={cle}
              type="button"
              onClick={() => { setTrade(cle); setServiceId(""); }}
              className={`rounded-xl border px-4 py-3 text-sm transition ${trade === cle ? "border-cuivre bg-cuivre/10" : "border-white/12 hover:border-white/30"}`}
            >
              {TRADES[cle].label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="service" className="mb-1.5 block text-sm text-craie/90">Prestation</label>
        <select id="service" className="champ" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value="">Je ne sais pas encore</option>
          {servicesDuMetier.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
      </div>

      <Zone label="Votre besoin" required maxLength={2000} {...champ("need")}
        placeholder="Surface, nombre de points, état actuel, contraintes d'accès, délai souhaité…" />

      <UploadPhotos urls={photos} onChange={setPhotos} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Nom" required autoComplete="name" {...champ("name")} />
        <Champ label="Téléphone" required type="tel" inputMode="tel" autoComplete="tel" {...champ("phone")} />
      </div>
      <Champ label="E-mail" type="email" autoComplete="email" {...champ("email")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Adresse" required autoComplete="street-address" {...champ("address")} />
        <Champ label="Ville" required autoComplete="address-level2" {...champ("city")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Date souhaitée" type="date" min={new Date().toISOString().slice(0, 10)} {...champ("preferredDate")} />
        <Champ label="Budget envisagé" {...champ("budget")} placeholder="Facultatif" />
      </div>

      <BandeauErreur>{message}</BandeauErreur>

      <button type="submit" disabled={envoi} className="bouton bouton-primaire w-full disabled:opacity-60">
        {envoi ? "Envoi…" : "Envoyer ma demande de devis"}
      </button>
      <p className="text-center text-xs text-fumee">Devis gratuit et sans engagement. Vos coordonnées ne servent qu&apos;à vous répondre.</p>
    </form>
  );
}
