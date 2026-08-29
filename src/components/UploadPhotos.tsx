"use client";
import { useState } from "react";
import { UPLOAD } from "@/lib/constants";

/**
 * Envoi des photos vers /api/upload. Le type et la taille sont verifies ici
 * pour le confort, et de nouveau cote serveur pour la securite.
 */
export function UploadPhotos({ urls, onChange }: { urls: string[]; onChange: (urls: string[]) => void }) {
  const [envoiEnCours, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  async function ajouter(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    setErreur("");
    const restants = UPLOAD.maxFiles - urls.length;
    if (restants <= 0) {
      setErreur(`${UPLOAD.maxFiles} photos maximum.`);
      return;
    }

    setEnvoi(true);
    const ajoutees: string[] = [];
    for (const fichier of Array.from(fichiers).slice(0, restants)) {
      if (!UPLOAD.mimeTypes.includes(fichier.type)) {
        setErreur("Formats acceptés : JPG, PNG, WebP, AVIF.");
        continue;
      }
      if (fichier.size > UPLOAD.maxBytes) {
        setErreur("Chaque photo doit peser moins de 5 Mo.");
        continue;
      }
      const corps = new FormData();
      corps.append("file", fichier);
      try {
        const reponse = await fetch("/api/upload", { method: "POST", body: corps });
        const json = await reponse.json();
        if (json.ok) ajoutees.push(json.data.url);
        else setErreur(json.message ?? "Envoi impossible.");
      } catch {
        setErreur("Envoi impossible. Vérifiez votre connexion.");
      }
    }
    onChange([...urls, ...ajoutees]);
    setEnvoi(false);
  }

  return (
    <div>
      <p className="mb-1.5 text-sm text-craie/90">Photos (facultatif)</p>
      <p className="mb-3 text-xs text-fumee">Une photo du tableau, du compteur ou de la fuite fait souvent gagner une visite.</p>

      <div className="flex flex-wrap gap-3">
        {urls.map((url) => (
          <div key={url} className="relative h-20 w-20 overflow-hidden rounded-xl border border-white/12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(urls.filter((u) => u !== url))}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-nuit/80 text-xs"
              aria-label="Retirer cette photo"
            >
              ×
            </button>
          </div>
        ))}

        {urls.length < UPLOAD.maxFiles && (
          <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-xl border border-dashed border-white/20 text-xs text-fumee hover:border-patine hover:text-patine">
            {envoiEnCours ? "…" : "+ Photo"}
            <input
              type="file"
              accept={UPLOAD.mimeTypes.join(",")}
              multiple
              className="sr-only"
              onChange={(e) => { void ajouter(e.target.files); e.target.value = ""; }}
            />
          </label>
        )}
      </div>
      {erreur && <p className="erreur-champ">{erreur}</p>}
    </div>
  );
}
