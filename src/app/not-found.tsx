import Link from "next/link";

export default function Introuvable() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-5 text-center">
      <div>
        <p className="font-mono text-sm text-cuivre">Erreur 404</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">Cette page n&apos;existe pas</h1>
        <p className="mt-4 text-fumee">Le lien est peut-être ancien. Revenez à l&apos;accueil ou décrivez-nous votre problème.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="bouton bouton-primaire">Accueil</Link>
          <Link href="/diagnostic" className="bouton bouton-secondaire">Décrire mon problème</Link>
        </div>
      </div>
    </div>
  );
}
