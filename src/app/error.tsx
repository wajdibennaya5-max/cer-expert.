"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function Erreur({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <div className="grid min-h-[70vh] place-items-center px-5 text-center">
      <div>
        <p className="font-mono text-sm text-alerte">Erreur</p>
        <h1 className="titre mt-4 text-4xl">La page n&apos;a pas pu s&apos;afficher</h1>
        <p className="mt-4 text-fumee">Réessayez. Si cela persiste, appelez-nous, nous prenons votre demande par téléphone.</p>
        {error.digest && <p className="mt-2 font-mono text-xs text-fumee">Référence technique : {error.digest}</p>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="bouton bouton-primaire">Réessayer</button>
          <Link href="/" className="bouton bouton-secondaire">Accueil</Link>
        </div>
      </div>
    </div>
  );
}
