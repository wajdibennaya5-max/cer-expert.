"use client";

import { useState } from "react";
import { useAction } from "convex/react";
import { Sparkles, Loader2, Link as LinkIcon, ShieldCheck } from "lucide-react";
import { api } from "@/convex/_generated/api";

interface RemarksCardProps {
  hseNotes?: string;
  photosUrl?: string;
  remarksRaw?: string;
  remarksAi?: string;
  projectName: string;
  date: string;
  onChange: (patch: { hseNotes?: string; photosUrl?: string; remarksRaw?: string; remarksAi?: string }) => void;
}

export default function RemarksCard({
  hseNotes,
  photosUrl,
  remarksRaw,
  remarksAi,
  projectName,
  date,
  onChange,
}: RemarksCardProps) {
  const expandRemarks = useAction(api.ai.expandRemarks);

  const [localHse, setLocalHse] = useState(hseNotes ?? "");
  const [localPhotos, setLocalPhotos] = useState(photosUrl ?? "");
  const [localRaw, setLocalRaw] = useState(remarksRaw ?? "");
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!localRaw.trim()) return;
    setGenerating(true);
    setAiError(null);
    try {
      const result = await expandRemarks({ rawNote: localRaw, projectName, date });
      onChange({ remarksRaw: localRaw, remarksAi: result.paragraph });
      if (!result.aiUsed) {
        setAiError("Clé IA non configurée côté serveur — note brute conservée telle quelle.");
      }
    } catch {
      setAiError("Échec de la génération IA. Réessayez.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="glass-card p-5">
        <p className="label-eyebrow mb-3 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" /> Accidents de travail / HSE
        </p>
        <textarea
          value={localHse}
          onChange={(e) => setLocalHse(e.target.value)}
          onBlur={() => onChange({ hseNotes: localHse })}
          rows={2}
          placeholder="Aucun accident de travail à signaler."
          className="input-glass resize-none"
        />

        <p className="label-eyebrow mb-1.5 mt-4 flex items-center gap-1.5">
          <LinkIcon className="h-3.5 w-3.5" /> Photos du jour (Google Drive)
        </p>
        <input
          value={localPhotos}
          onChange={(e) => setLocalPhotos(e.target.value)}
          onBlur={() => onChange({ photosUrl: localPhotos })}
          placeholder="https://drive.google.com/drive/folders/…"
          className="input-glass"
        />
      </div>

      <div className="glass-card p-5">
        <p className="label-eyebrow mb-3 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-solar-400" /> Remarques & IA
        </p>
        <textarea
          value={localRaw}
          onChange={(e) => setLocalRaw(e.target.value)}
          onBlur={() => onChange({ remarksRaw: localRaw })}
          rows={2}
          placeholder='Ex. "Pluie 14h, livraison incomplète"'
          className="input-glass resize-none"
        />

        <button
          type="button"
          onClick={handleGenerate}
          disabled={generating || !localRaw.trim()}
          className="btn-ghost mt-2.5 px-3 py-1.5 text-xs"
        >
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-solar-400" />}
          Générer un paragraphe professionnel
        </button>

        {aiError && <p className="mt-2 text-xs text-solar-300">{aiError}</p>}

        {remarksAi && (
          <div className="mt-3 rounded-xl border border-solar-400/20 bg-solar-400/[0.04] p-3.5 text-sm leading-relaxed text-white/75">
            {remarksAi}
          </div>
        )}
      </div>
    </div>
  );
}
