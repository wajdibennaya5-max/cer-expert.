/**
 * Signature visuelle du site : un trait unique qui commence en trace de circuit
 * imprime (angles droits, electricite) et se termine en tuyauterie (courbes, eau).
 * Reutilise en separateur entre les sections.
 */
export function Trace({ className = "", anime = true }: { className?: string; anime?: boolean }) {
  return (
    <svg
      viewBox="0 0 1200 60"
      className={className}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="trace-degrade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--color-cuivre)" stopOpacity="0" />
          <stop offset="25%" stopColor="var(--color-cuivre)" />
          <stop offset="70%" stopColor="var(--color-patine)" />
          <stop offset="100%" stopColor="var(--color-patine)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 30 H180 L210 8 H330 L360 30 H520 L548 52 H640 C700 52 700 8 760 8 C820 8 820 52 880 52 C940 52 940 30 1000 30 H1200"
        stroke="url(#trace-degrade)"
        strokeWidth="1.5"
        className={anime ? "trace-anim" : undefined}
      />
      <circle cx="360" cy="30" r="3" fill="var(--color-cuivre)" />
      <circle cx="760" cy="8" r="3" fill="var(--color-patine)" />
    </svg>
  );
}

export function Separateur() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-2 opacity-60">
      <Trace className="h-[30px] w-full" anime={false} />
    </div>
  );
}
