import Link from "next/link";
import { ICONES, IconeFleche } from "./Icones";

export type ServiceCarte = {
  id: string;
  slug: string;
  trade: string;
  title: string;
  excerpt: string;
  icon: string;
  emergency: boolean;
};

export function CarteService({ service }: { service: ServiceCarte }) {
  const Icone = ICONES[service.icon] ?? ICONES.tools;
  const elec = service.trade === "ELECTRICITE";

  return (
    <Link
      href={`/services/${service.slug}`}
      className="verre group relative flex flex-col gap-3 p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20"
    >
      <span
        className={`grid h-11 w-11 place-items-center rounded-xl border ${
          elec ? "border-cuivre/30 bg-cuivre/10 text-cuivre" : "border-patine/30 bg-patine/10 text-patine"
        }`}
      >
        <Icone className="h-5 w-5" />
      </span>
      <h3 className="titre text-lg">{service.title}</h3>
      <p className="text-sm leading-relaxed text-fumee">{service.excerpt}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm text-craie/80 transition group-hover:gap-3 group-hover:text-craie">
        Voir la prestation <IconeFleche className="h-4 w-4" />
      </span>
      {service.emergency && (
        <span className="badge absolute right-4 top-4 border-alerte/40 text-alerte">Urgence</span>
      )}
    </Link>
  );
}
