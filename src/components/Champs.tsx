"use client";
import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from "react";

type Commun = { label: string; erreur?: string; aide?: string };

export function Champ({ label, erreur, aide, ...props }: Commun & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-craie/90">
        {label} {props.required && <span className="text-cuivre" aria-hidden="true">*</span>}
      </label>
      <input id={id} className="champ" aria-invalid={Boolean(erreur)} aria-describedby={erreur ? `${id}-err` : undefined} {...props} />
      {aide && !erreur && <p className="mt-1 text-xs text-fumee">{aide}</p>}
      {erreur && <p id={`${id}-err`} className="erreur-champ">{erreur}</p>}
    </div>
  );
}

export function Zone({ label, erreur, aide, ...props }: Commun & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-craie/90">
        {label} {props.required && <span className="text-cuivre" aria-hidden="true">*</span>}
      </label>
      <textarea id={id} rows={4} className="champ" aria-invalid={Boolean(erreur)} aria-describedby={erreur ? `${id}-err` : undefined} {...props} />
      {aide && !erreur && <p className="mt-1 text-xs text-fumee">{aide}</p>}
      {erreur && <p id={`${id}-err`} className="erreur-champ">{erreur}</p>}
    </div>
  );
}

/** Champ piege : invisible pour un humain, rempli par la plupart des robots. */
export function Piege({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
      <label>
        Ne pas remplir
        <input type="text" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function BandeauErreur({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl border border-alerte/40 bg-alerte/10 px-4 py-3 text-sm text-craie">
      {children}
    </p>
  );
}

export function Choix({
  options,
  valeur,
  onChoisir,
  colonnes = 2,
}: {
  options: { value: string; label: string; hint?: string }[];
  valeur?: string;
  onChoisir: (value: string) => void;
  colonnes?: 1 | 2;
}) {
  return (
    <div className={`grid gap-3 ${colonnes === 2 ? "sm:grid-cols-2" : ""}`} role="radiogroup">
      {options.map((option) => {
        const actif = valeur === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={actif}
            onClick={() => onChoisir(option.value)}
            className={`rounded-2xl border p-4 text-left transition ${
              actif ? "border-cuivre bg-cuivre/10" : "border-white/12 bg-white/3 hover:border-white/25"
            }`}
          >
            <span className="block text-sm font-medium">{option.label}</span>
            {option.hint && <span className="mt-1 block text-xs text-fumee">{option.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}
