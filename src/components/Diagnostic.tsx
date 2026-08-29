"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { PROBLEMS, TRADES, URGENCIES, type Trade } from "@/lib/constants";
import { Champ, Zone, Choix, Piege, BandeauErreur } from "./Champs";
import { UploadPhotos } from "./UploadPhotos";
import { IconeEclair, IconeGoutte, IconeFleche } from "./Icones";

type Reponse = { label: string; value: string };

const ETAPES = ["Métier", "Problème", "Précisions", "Urgence", "Détails", "Adresse", "Contact", "Récapitulatif"] as const;

export function Diagnostic({ metierInitial, creneaux }: { metierInitial?: string; creneaux: string[] }) {
  const [etape, setEtape] = useState(metierInitial ? 1 : 0);
  const [trade, setTrade] = useState<Trade | "">((metierInitial as Trade) ?? "");
  const [problem, setProblem] = useState("");
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [urgency, setUrgency] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [adresse, setAdresse] = useState({ address: "", city: "" });
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [souhait, setSouhait] = useState({ preferredDate: "", preferredSlot: "" });
  const [piege, setPiege] = useState("");

  const [envoi, setEnvoi] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [erreurGenerale, setErreurGenerale] = useState("");
  const [reference, setReference] = useState("");

  const problemes = trade ? PROBLEMS[trade] : [];
  const questions = useMemo(() => problemes.find((p) => p.value === problem)?.questions ?? [], [problemes, problem]);

  // L'etape "Precisions" est sautee quand le probleme choisi n'a pas de question.
  const etapesUtiles = questions.length === 0 ? ETAPES.filter((_, i) => i !== 2) : ETAPES;
  const progression = Math.round(((etape + 1) / ETAPES.length) * 100);

  function suivant() {
    setErreurs({});
    const manque = valider(etape);
    if (manque) { setErreurs(manque); return; }
    setEtape((e) => (e === 1 && questions.length === 0 ? 3 : e + 1));
  }
  function precedent() {
    setErreurs({});
    setEtape((e) => (e === 3 && questions.length === 0 ? 1 : Math.max(0, e - 1)));
  }

  function valider(index: number): Record<string, string> | null {
    if (index === 0 && !trade) return { form: "Choisissez d'abord un métier." };
    if (index === 1 && !problem) return { form: "Sélectionnez le problème le plus proche." };
    if (index === 3 && !urgency) return { form: "Indiquez le degré d'urgence." };
    if (index === 5) {
      const e: Record<string, string> = {};
      if (adresse.address.trim().length < 5) e.address = "Adresse trop courte.";
      if (adresse.city.trim().length < 2) e.city = "Indiquez la ville.";
      return Object.keys(e).length ? e : null;
    }
    if (index === 6) {
      const e: Record<string, string> = {};
      if (contact.name.trim().length < 2) e.name = "Indiquez votre nom.";
      if (!/^[+]?[\d\s.\-()]{8,20}$/.test(contact.phone.trim())) e.phone = "Numéro de téléphone invalide.";
      return Object.keys(e).length ? e : null;
    }
    return null;
  }

  async function envoyer() {
    setEnvoi(true);
    setErreurGenerale("");
    setErreurs({});
    const answers: Reponse[] = questions.map((q) => ({ label: q.label, value: reponses[q.id] ?? "Non précisé" }));

    try {
      const reponse = await fetch("/api/interventions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trade, problem, answers, urgency, description, photos,
          ...adresse, ...contact, ...souhait, website: piege,
        }),
      });
      const json = await reponse.json();
      if (!json.ok) {
        setErreurs(json.errors ?? {});
        setErreurGenerale(json.message ?? "Envoi impossible.");
        return;
      }
      setReference(json.data.reference);
    } catch {
      setErreurGenerale("Connexion impossible. Réessayez ou appelez-nous.");
    } finally {
      setEnvoi(false);
    }
  }

  if (reference) {
    return (
      <div className="verre mx-auto max-w-2xl p-8 text-center">
        <p className="eyebrow justify-center">Demande enregistrée</p>
        <h2 className="titre mt-4 text-3xl">Nous vous rappelons rapidement</h2>
        <p className="mt-4 text-fumee">Conservez ce numéro, il identifie votre demande.</p>
        <p className="mt-6 rounded-2xl border border-cuivre/30 bg-cuivre/10 px-6 py-4 font-mono text-2xl text-cuivre-clair">{reference}</p>
        <p className="mt-6 text-sm text-fumee">
          Urgence en cours&nbsp;? N&apos;attendez pas notre rappel, appelez directement.
        </p>
        <Link href="/" className="bouton bouton-secondaire mt-8">Retour à l&apos;accueil</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progression */}
      <div className="mb-8">
        <div className="flex items-center justify-between font-mono text-xs text-fumee">
          <span>Étape {etapesUtiles.indexOf(ETAPES[etape]) + 1} / {etapesUtiles.length}</span>
          <span>{ETAPES[etape]}</span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-cuivre to-patine transition-all duration-500" style={{ width: `${progression}%` }} />
        </div>
      </div>

      <div className="verre p-6 sm:p-8">
        <Piege value={piege} onChange={setPiege} />

        {etape === 0 && (
          <fieldset>
            <legend className="titre text-2xl">De quel métier s&apos;agit-il&nbsp;?</legend>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(Object.keys(TRADES) as Trade[]).map((cle) => {
                const actif = trade === cle;
                const Icone = cle === "ELECTRICITE" ? IconeEclair : IconeGoutte;
                return (
                  <button
                    key={cle}
                    type="button"
                    onClick={() => { setTrade(cle); setProblem(""); }}
                    className={`rounded-2xl border p-6 text-left transition ${actif ? "border-cuivre bg-cuivre/10" : "border-white/12 hover:border-white/30"}`}
                  >
                    <Icone className={`h-7 w-7 ${cle === "ELECTRICITE" ? "text-cuivre" : "text-patine"}`} />
                    <span className="titre mt-4 block text-xl">{TRADES[cle].label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {etape === 1 && (
          <fieldset>
            <legend className="titre text-2xl">Que se passe-t-il&nbsp;?</legend>
            <p className="mt-2 text-sm text-fumee">Choisissez la description la plus proche.</p>
            <div className="mt-6">
              <Choix options={problemes.map((p) => ({ value: p.value, label: p.label }))} valeur={problem} onChoisir={setProblem} />
            </div>
          </fieldset>
        )}

        {etape === 2 && questions.length > 0 && (
          <fieldset>
            <legend className="titre text-2xl">Quelques précisions</legend>
            <div className="mt-6 space-y-6">
              {questions.map((question) => (
                <div key={question.id}>
                  <p className="mb-3 text-sm text-craie/90">{question.label}</p>
                  <Choix
                    options={question.options.map((o) => ({ value: o, label: o }))}
                    valeur={reponses[question.id]}
                    onChoisir={(v) => setReponses((r) => ({ ...r, [question.id]: v }))}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        )}

        {etape === 3 && (
          <fieldset>
            <legend className="titre text-2xl">Dans quel délai&nbsp;?</legend>
            <div className="mt-6">
              <Choix options={URGENCIES.map((u) => ({ value: u.value, label: u.label, hint: u.hint }))} valeur={urgency} onChoisir={setUrgency} colonnes={1} />
            </div>
          </fieldset>
        )}

        {etape === 4 && (
          <div className="space-y-6">
            <h2 className="titre text-2xl">Décrivez ce que vous constatez</h2>
            <Zone
              label="Description"
              placeholder="Depuis quand ? Ce que vous avez déjà essayé, ce que vous entendez ou voyez…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
            />
            <UploadPhotos urls={photos} onChange={setPhotos} />
          </div>
        )}

        {etape === 5 && (
          <div className="space-y-5">
            <h2 className="titre text-2xl">Où devons-nous intervenir&nbsp;?</h2>
            <Champ label="Adresse" required autoComplete="street-address" value={adresse.address} erreur={erreurs.address}
              onChange={(e) => setAdresse((a) => ({ ...a, address: e.target.value }))} placeholder="Numéro, rue, étage, code d'accès" />
            <Champ label="Ville" required autoComplete="address-level2" value={adresse.city} erreur={erreurs.city}
              onChange={(e) => setAdresse((a) => ({ ...a, city: e.target.value }))} />
          </div>
        )}

        {etape === 6 && (
          <div className="space-y-5">
            <h2 className="titre text-2xl">Comment vous joindre&nbsp;?</h2>
            <Champ label="Nom" required autoComplete="name" value={contact.name} erreur={erreurs.name}
              onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))} />
            <Champ label="Téléphone" required type="tel" inputMode="tel" autoComplete="tel" value={contact.phone} erreur={erreurs.phone}
              onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))} aide="C'est par ce numéro que nous vous rappelons." />
            <Champ label="E-mail" type="email" autoComplete="email" value={contact.email} erreur={erreurs.email}
              onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ label="Date souhaitée" type="date" value={souhait.preferredDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setSouhait((s) => ({ ...s, preferredDate: e.target.value }))} />
              <div>
                <label className="mb-1.5 block text-sm text-craie/90" htmlFor="creneau">Créneau souhaité</label>
                <select id="creneau" className="champ" value={souhait.preferredSlot} onChange={(e) => setSouhait((s) => ({ ...s, preferredSlot: e.target.value }))}>
                  <option value="">Peu importe</option>
                  {creneaux.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {etape === 7 && (
          <div>
            <h2 className="titre text-2xl">Vérifiez avant d&apos;envoyer</h2>
            <dl className="mt-6 divide-y divide-white/8 text-sm">
              {[
                ["Métier", trade ? TRADES[trade].label : ""],
                ["Problème", problemes.find((p) => p.value === problem)?.label ?? ""],
                ...questions.map((q) => [q.label, reponses[q.id] ?? "Non précisé"] as [string, string]),
                ["Urgence", URGENCIES.find((u) => u.value === urgency)?.label ?? ""],
                ["Adresse", `${adresse.address}, ${adresse.city}`],
                ["Contact", `${contact.name} — ${contact.phone}`],
                ["Souhait", souhait.preferredDate ? `${souhait.preferredDate} ${souhait.preferredSlot}` : "Dès que possible"],
                ["Photos", photos.length ? `${photos.length} jointe(s)` : "Aucune"],
              ].map(([label, valeur]) => (
                <div key={label} className="flex justify-between gap-6 py-3">
                  <dt className="text-fumee">{label}</dt>
                  <dd className="text-right">{valeur}</dd>
                </div>
              ))}
            </dl>
            {description && <p className="mt-4 rounded-xl bg-white/4 p-4 text-sm text-fumee">{description}</p>}
          </div>
        )}

        {(erreurs.form || erreurGenerale) && (
          <div className="mt-6"><BandeauErreur>{erreurs.form || erreurGenerale}</BandeauErreur></div>
        )}

        <div className="mt-8 flex items-center justify-between gap-4">
          <button type="button" onClick={precedent} className="text-sm text-fumee hover:text-craie disabled:opacity-30" disabled={etape === 0}>
            Retour
          </button>
          {etape < 7 ? (
            <button type="button" onClick={suivant} className="bouton bouton-primaire">
              Continuer <IconeFleche className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" onClick={() => void envoyer()} disabled={envoi} className="bouton bouton-primaire disabled:opacity-60">
              {envoi ? "Envoi…" : "Envoyer ma demande"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
