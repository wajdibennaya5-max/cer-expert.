"use client";
import { useState } from "react";
import { Champ, Zone, Piege, BandeauErreur } from "./Champs";

export function FormulaireContact() {
  const [valeurs, setValeurs] = useState({ name: "", phone: "", email: "", subject: "", body: "" });
  const [piege, setPiege] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  const champ = (cle: keyof typeof valeurs) => ({
    value: valeurs[cle],
    erreur: erreurs[cle],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValeurs((v) => ({ ...v, [cle]: e.target.value })),
  });

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true); setErreurs({}); setMessage("");
    try {
      const reponse = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...valeurs, website: piege }),
      });
      const json = await reponse.json();
      if (!json.ok) { setErreurs(json.errors ?? {}); setMessage(json.message ?? "Envoi impossible."); return; }
      setEnvoye(true);
    } catch {
      setMessage("Connexion impossible. Réessayez dans un instant.");
    } finally { setEnvoi(false); }
  }

  if (envoye) {
    return (
      <div className="verre p-8 text-center">
        <h2 className="titre text-2xl">Message envoyé</h2>
        <p className="mt-3 text-fumee">Nous répondons sous 24 h ouvrées. Pour une urgence, appelez plutôt.</p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="verre space-y-5 p-6 sm:p-8" noValidate>
      <Piege value={piege} onChange={setPiege} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Nom" required autoComplete="name" {...champ("name")} />
        <Champ label="Téléphone" required type="tel" inputMode="tel" autoComplete="tel" {...champ("phone")} />
      </div>
      <Champ label="E-mail" type="email" autoComplete="email" {...champ("email")} />
      <Champ label="Objet" required {...champ("subject")} />
      <Zone label="Message" required maxLength={2000} {...champ("body")} />
      <BandeauErreur>{message}</BandeauErreur>
      <button type="submit" disabled={envoi} className="bouton bouton-primaire w-full disabled:opacity-60">
        {envoi ? "Envoi…" : "Envoyer le message"}
      </button>
    </form>
  );
}
