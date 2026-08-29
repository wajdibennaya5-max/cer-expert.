"use client";
import { useRef, useState, useCallback } from "react";

/** Comparateur avant / apres : curseur au doigt, a la souris et au clavier. */
export function AvantApres({ avant, apres, legende }: { avant: string; apres: string; legende?: string }) {
  const [position, setPosition] = useState(50);
  const zone = useRef<HTMLDivElement>(null);

  const deplacer = useCallback((clientX: number) => {
    const rect = zone.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <figure className="verre overflow-hidden">
      <div
        ref={zone}
        className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden sm:aspect-[16/10]"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); deplacer(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons === 1) deplacer(e.clientX); }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={apres} alt="Après travaux" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avant} alt="Avant travaux" className="absolute inset-0 h-full w-full object-cover" style={{ width: zone.current?.offsetWidth ?? "100%" }} loading="lazy" />
        </div>

        <div className="pointer-events-none absolute inset-y-0 w-px bg-gradient-to-b from-cuivre via-craie to-patine" style={{ left: `${position}%` }} />
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Comparer avant et après"
          className="absolute inset-x-0 bottom-4 mx-auto w-[85%] accent-cuivre"
        />
        <span className="absolute left-3 top-3 badge border-white/20 bg-nuit/70 text-craie">Avant</span>
        <span className="absolute right-3 top-3 badge border-patine/40 bg-nuit/70 text-patine-clair">Après</span>
      </div>
      {legende && <figcaption className="px-5 py-4 text-sm text-fumee">{legende}</figcaption>}
    </figure>
  );
}
