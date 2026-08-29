"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Champ, BandeauErreur } from "@/components/Champs";

function Formulaire() {
  const router = useRouter();
  const suite = useSearchParams().get("suite") ?? "/admin";
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function connecter(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setMessage("");
    try {
      const reponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: motDePasse }),
      });
      const json = await reponse.json();
      if (!json.ok) { setMessage(json.message ?? "Connexion impossible."); return; }
      router.push(suite);
      router.refresh();
    } catch {
      setMessage("Connexion impossible. Vérifiez votre réseau.");
    } finally { setEnvoi(false); }
  }

  return (
    <form onSubmit={connecter} className="verre w-full max-w-sm space-y-5 p-8" noValidate>
      <div>
        <p className="eyebrow">Espace propriétaire</p>
        <h1 className="titre mt-3 text-2xl">Connexion</h1>
      </div>
      <Champ label="Adresse e-mail" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Champ label="Mot de passe" type="password" required autoComplete="current-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
      <BandeauErreur>{message}</BandeauErreur>
      <button type="submit" disabled={envoi} className="bouton bouton-primaire w-full disabled:opacity-60">
        {envoi ? "Vérification…" : "Se connecter"}
      </button>
      <p className="text-xs text-fumee">
        Identifiants oubliés&nbsp;? Relancez <code className="font-mono">npm run db:seed</code> sur le serveur pour recréer un
        mot de passe temporaire, ou consultez le README.
      </p>
    </form>
  );
}

export default function PageConnexion() {
  return (
    <div className="grid min-h-screen place-items-center px-5">
      <Suspense fallback={null}>
        <Formulaire />
      </Suspense>
    </div>
  );
}
