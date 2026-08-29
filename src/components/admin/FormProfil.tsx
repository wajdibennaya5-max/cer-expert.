"use client";
import { useState } from "react";
import { Champ, BandeauErreur } from "@/components/Champs";

export function FormProfil({ nom, email }: { nom: string; email: string }) {
  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [succes, setSucces] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function changer(e: React.FormEvent) {
    e.preventDefault();
    setMessage(""); setSucces("");
    if (nouveau !== confirmation) { setMessage("Les deux nouveaux mots de passe ne correspondent pas."); return; }
    if (nouveau.length < 10) { setMessage("Choisissez un mot de passe d'au moins 10 caractères."); return; }

    setEnvoi(true);
    try {
      const reponse = await fetch("/api/profil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: actuel, newPassword: nouveau }),
      });
      const json = await reponse.json();
      if (!json.ok) { setMessage(json.message ?? "Modification impossible."); return; }
      setSucces("Mot de passe modifié.");
      setActuel(""); setNouveau(""); setConfirmation("");
    } catch {
      setMessage("Modification impossible.");
    } finally { setEnvoi(false); }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="verre p-6">
        <h2 className="titre text-xl">Compte</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-fumee">Nom</dt><dd>{nom}</dd></div>
          <div className="flex justify-between"><dt className="text-fumee">Adresse e-mail</dt><dd>{email}</dd></div>
        </dl>
      </div>

      <form onSubmit={changer} className="verre space-y-5 p-6" noValidate>
        <h2 className="titre text-xl">Changer le mot de passe</h2>
        <Champ label="Mot de passe actuel" type="password" required autoComplete="current-password" value={actuel} onChange={(e) => setActuel(e.target.value)} />
        <Champ label="Nouveau mot de passe" type="password" required autoComplete="new-password" value={nouveau}
          aide="10 caractères minimum. Une phrase longue est plus sûre qu'un mot compliqué." onChange={(e) => setNouveau(e.target.value)} />
        <Champ label="Confirmer le nouveau mot de passe" type="password" required autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
        <BandeauErreur>{message}</BandeauErreur>
        {succes && <p className="text-sm text-patine">{succes}</p>}
        <button type="submit" disabled={envoi} className="bouton bouton-primaire disabled:opacity-60">
          {envoi ? "Modification…" : "Modifier le mot de passe"}
        </button>
      </form>
    </div>
  );
}
