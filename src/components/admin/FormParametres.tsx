"use client";
import { useState } from "react";
import type { SiteSettings } from "@/config/site";
import { Champ, Zone, BandeauErreur } from "@/components/Champs";

const JOURS = [
  { valeur: 1, label: "Lun" }, { valeur: 2, label: "Mar" }, { valeur: 3, label: "Mer" },
  { valeur: 4, label: "Jeu" }, { valeur: 5, label: "Ven" }, { valeur: 6, label: "Sam" }, { valeur: 0, label: "Dim" },
];

export function FormParametres({ initial }: { initial: SiteSettings }) {
  const [v, setV] = useState(initial);
  const [message, setMessage] = useState("");
  const [succes, setSucces] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  function set<K extends keyof SiteSettings>(cle: K, valeur: SiteSettings[K]) {
    setV((etat) => ({ ...etat, [cle]: valeur }));
    setSucces(false);
  }

  async function enregistrer() {
    setEnvoi(true); setMessage(""); setSucces(false);
    try {
      const reponse = await fetch("/api/parametres", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const json = await reponse.json();
      if (!json.ok) { setMessage(json.message ?? "Enregistrement impossible."); return; }
      setSucces(true);
    } catch {
      setMessage("Enregistrement impossible. Vérifiez votre connexion.");
    } finally { setEnvoi(false); }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <section className="verre space-y-5 p-6">
        <h2 className="titre text-xl">Votre activité</h2>
        <Champ label="Nom affiché" value={v.businessName} onChange={(e) => set("businessName", e.target.value)} />
        <Champ label="Raison sociale (mentions légales)" value={v.legalName} onChange={(e) => set("legalName", e.target.value)} />
        <Zone label="Phrase d'accroche" rows={2} value={v.tagline} onChange={(e) => set("tagline", e.target.value)} />
        <Champ label="Horaires" value={v.hours} onChange={(e) => set("hours", e.target.value)} />
      </section>

      <section className="verre space-y-5 p-6">
        <h2 className="titre text-xl">Contact</h2>
        <Champ label="Téléphone" value={v.phone} onChange={(e) => set("phone", e.target.value)} />
        <Champ label="WhatsApp" value={v.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} aide="Avec l'indicatif pays, par exemple +216…" />
        <Champ label="E-mail" type="email" value={v.email} onChange={(e) => set("email", e.target.value)} />
        <Champ label="Adresse" value={v.addressLine} onChange={(e) => set("addressLine", e.target.value)} />
        <Champ label="Zone d'intervention" value={v.zones.join(", ")} aide="Villes séparées par des virgules."
          onChange={(e) => set("zones", e.target.value.split(",").map((z) => z.trim()).filter(Boolean))} />
        <Champ label="Carte à intégrer" value={v.mapEmbedUrl} aide="Adresse d'intégration Google Maps (facultatif)."
          onChange={(e) => set("mapEmbedUrl", e.target.value)} />
      </section>

      <section className="verre space-y-5 p-6">
        <h2 className="titre text-xl">Urgences et chiffres clés</h2>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={v.emergencyAvailable} onChange={(e) => set("emergencyAvailable", e.target.checked)} className="h-4 w-4 accent-cuivre" />
          Afficher le bandeau de disponibilité en urgence
        </label>
        <Champ label="Texte de disponibilité" value={v.emergencyNote} onChange={(e) => set("emergencyNote", e.target.value)} />

        <div className="space-y-3">
          <p className="text-sm text-craie/90">Quatre chiffres affichés sur la page d&apos;accueil</p>
          {v.stats.map((stat, i) => (
            <div key={i} className="grid grid-cols-[100px_1fr] gap-3">
              <input className="champ" value={stat.value} aria-label={`Chiffre ${i + 1}`}
                onChange={(e) => set("stats", v.stats.map((s, j) => (i === j ? { ...s, value: e.target.value } : s)))} />
              <input className="champ" value={stat.label} aria-label={`Légende ${i + 1}`}
                onChange={(e) => set("stats", v.stats.map((s, j) => (i === j ? { ...s, label: e.target.value } : s)))} />
            </div>
          ))}
        </div>
      </section>

      <section className="verre space-y-5 p-6">
        <h2 className="titre text-xl">Prix</h2>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={v.showPrices} onChange={(e) => set("showPrices", e.target.checked)} className="h-4 w-4 accent-cuivre" />
          Afficher les prix indicatifs sur les fiches de prestation
        </label>
        <Champ label="Devise (code à 3 lettres)" value={v.currency} maxLength={3} onChange={(e) => set("currency", e.target.value.toUpperCase())} />
      </section>

      <section className="verre space-y-5 p-6">
        <h2 className="titre text-xl">Réservation en ligne</h2>
        <div>
          <p className="mb-2 text-sm text-craie/90">Jours travaillés</p>
          <div className="flex flex-wrap gap-2">
            {JOURS.map((jour) => {
              const actif = v.workingDays.includes(jour.valeur);
              return (
                <button
                  key={jour.valeur}
                  type="button"
                  onClick={() => set("workingDays", actif ? v.workingDays.filter((j) => j !== jour.valeur) : [...v.workingDays, jour.valeur])}
                  className={`rounded-lg border px-3 py-2 text-xs ${actif ? "border-cuivre bg-cuivre/10 text-cuivre-clair" : "border-white/12 text-fumee"}`}
                  aria-pressed={actif}
                >
                  {jour.label}
                </button>
              );
            })}
          </div>
        </div>
        <Champ label="Créneaux proposés" value={v.slots.join(", ")} aide="Format 24 h, séparés par des virgules : 08:00, 09:30…"
          onChange={(e) => set("slots", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ label="Délai minimum (heures)" type="number" value={v.bookingLeadHours}
            aide="Temps entre la réservation et le rendez-vous." onChange={(e) => set("bookingLeadHours", Number(e.target.value))} />
          <Champ label="Calendrier ouvert sur (jours)" type="number" value={v.bookingHorizonDays}
            onChange={(e) => set("bookingHorizonDays", Number(e.target.value))} />
        </div>
      </section>

      <section className="verre space-y-5 p-6">
        <h2 className="titre text-xl">Référencement</h2>
        <Champ label="Titre du site (Google)" value={v.seoTitle} maxLength={120} onChange={(e) => set("seoTitle", e.target.value)} />
        <Zone label="Description (Google)" rows={3} maxLength={300} value={v.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
      </section>

      <div className="sticky bottom-4 flex items-center gap-4">
        <button type="button" onClick={() => void enregistrer()} disabled={envoi} className="bouton bouton-primaire disabled:opacity-60">
          {envoi ? "Enregistrement…" : "Enregistrer les modifications"}
        </button>
        {succes && <span className="text-sm text-patine">Enregistré. Le site public se met à jour en moins d&apos;une minute.</span>}
      </div>
      <BandeauErreur>{message}</BandeauErreur>
    </div>
  );
}
