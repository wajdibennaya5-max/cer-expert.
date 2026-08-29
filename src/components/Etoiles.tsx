import { IconeEtoile } from "./Icones";

export function Etoiles({ note, className = "h-4 w-4" }: { note: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5 text-cuivre" role="img" aria-label={`Note : ${note} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <IconeEtoile key={i} className={className} pleine={i <= note} />
      ))}
    </span>
  );
}
