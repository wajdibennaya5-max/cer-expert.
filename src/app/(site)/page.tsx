import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Trace, Separateur } from "@/components/Trace";
import { Reveal } from "@/components/Reveal";
import { CarteService } from "@/components/CarteService";
import { AvantApres } from "@/components/AvantApres";
import { Etoiles } from "@/components/Etoiles";
import { FaqListe } from "@/components/FaqListe";
import { IconeEclair, IconeGoutte, IconeTelephone, IconeWhatsapp, IconeBouclier, IconeHorloge, IconeOutils, IconePin } from "@/components/Icones";
import { whatsappLink } from "@/lib/utils";

export const revalidate = 60;

const etapes = [
  { titre: "Vous décrivez la panne", texte: "Trois questions en ligne, ou un appel. Photos possibles pour gagner du temps." },
  { titre: "Nous confirmons le créneau", texte: "Rappel sous 30 minutes en journée avec une heure d'arrivée ferme." },
  { titre: "Diagnostic sur place", texte: "Cause identifiée et prix annoncé avant de commencer. Rien n'est engagé sans votre accord." },
  { titre: "Réparation et vérification", texte: "Test de l'installation devant vous, chantier laissé propre, garantie remise." },
];

const engagements = [
  { icone: IconeHorloge, titre: "Heure d'arrivée annoncée", texte: "Pas de « entre 8 h et 18 h ». Un créneau précis, et un message si nous avons du retard." },
  { icone: IconeBouclier, titre: "Prix annoncé avant travaux", texte: "Le diagnostic donne un montant. Il ne bouge pas sans votre accord écrit." },
  { icone: IconeOutils, titre: "Matériel aux normes", texte: "Appareillage de marque, sections de câble et protections conformes à l'installation." },
  { icone: IconePin, titre: "Artisan local", texte: "Basés dans la zone, nous revenons sous garantie sans discuter." },
];

export default async function Accueil() {
  const s = await getSettings();

  const [services, projets, avis, faq] = await Promise.all([
    prisma.service.findMany({ where: { published: true }, orderBy: { position: "asc" }, take: 6 }).catch(() => []),
    prisma.project.findMany({ where: { published: true }, orderBy: { position: "asc" }, take: 3 }).catch(() => []),
    prisma.review.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 3 }).catch(() => []),
    prisma.faq.findMany({ where: { published: true }, orderBy: { position: "asc" }, take: 6 }).catch(() => []),
  ]);

  const comparatif = projets.find((p) => p.beforeUrl && p.afterUrl);

  return (
    <>
      {/* ------------------------------------------------------------------ HERO */}
      <section className="relative overflow-hidden px-5 pb-20 pt-14 sm:pt-20">
        <Trace className="pointer-events-none absolute inset-x-0 top-40 h-40 w-full opacity-70" />
        <div className="relative mx-auto max-w-6xl">
          <p className="eyebrow">Électricité · Plomberie · {s.zones[0]}</p>

          <h1 className="titre mt-5 max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl">
            Une panne d&apos;électricité ou une fuite <span className="bg-gradient-to-r from-cuivre-clair to-patine bg-clip-text text-transparent">ne prévient pas.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fumee">
            Dépannage, installation et rénovation, {s.zones.slice(0, 3).join(", ")} et alentours.
            Décrivez votre problème en deux minutes : nous arrivons avec la bonne pièce du premier coup.
          </p>

          {s.emergencyAvailable && (
            <p className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-patine/30 bg-patine/8 px-4 py-2 text-sm text-patine-clair">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-patine opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-patine" />
              </span>
              {s.emergencyNote}
            </p>
          )}

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/diagnostic" className="bouton bouton-primaire">Décrire mon problème</Link>
            <Link href="/devis" className="bouton bouton-secondaire">Obtenir un devis gratuit</Link>
            <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="bouton bouton-secondaire sm:hidden">
              <IconeTelephone className="h-4 w-4 text-cuivre" /> Appeler maintenant
            </a>
          </div>

          <div className="mt-8 hidden items-center gap-6 text-sm text-fumee sm:flex">
            <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-craie">
              <IconeTelephone className="h-4 w-4 text-cuivre" /> {s.phone}
            </a>
            <a href={whatsappLink(s.whatsapp, "Bonjour, j'ai une urgence.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-craie">
              <IconeWhatsapp className="h-4 w-4 text-patine" /> WhatsApp
            </a>
            <span>{s.hours}</span>
          </div>

          {/* Chiffres cles, modifiables dans /admin/parametres */}
          <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 lg:grid-cols-4">
            {s.stats.map((stat) => (
              <div key={stat.label} className="bg-nuit/80 px-5 py-6">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="titre text-3xl text-craie sm:text-4xl">{stat.value}</dd>
                <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-fumee">{stat.label}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* -------------------------------------------------------------- METIERS */}
      <section className="px-5 py-16" aria-labelledby="metiers">
        <div className="mx-auto max-w-6xl">
          <p className="eyebrow">Deux métiers, un seul interlocuteur</p>
          <h2 id="metiers" className="titre mt-4 text-3xl sm:text-4xl">Ce que nous prenons en charge</h2>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <Reveal>
              <article className="verre h-full border-cuivre/20 p-7">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-cuivre/12 text-cuivre"><IconeEclair className="h-6 w-6" /></span>
                <h3 className="titre mt-5 text-2xl">Électricité</h3>
                <p className="mt-3 text-sm leading-relaxed text-fumee">
                  Recherche de panne, tableau, mise aux normes, éclairage, prises et rénovation complète.
                  Installation testée et documentée avant remise des clés.
                </p>
                <Link href="/services?metier=ELECTRICITE" className="mt-6 inline-flex text-sm text-cuivre-clair hover:underline">Voir les prestations d’électricité →</Link>
              </article>
            </Reveal>
            <Reveal delay={80}>
              <article className="verre h-full border-patine/20 p-7">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-patine/12 text-patine"><IconeGoutte className="h-6 w-6" /></span>
                <h3 className="titre mt-5 text-2xl">Plomberie</h3>
                <p className="mt-3 text-sm leading-relaxed text-fumee">
                  Fuite, recherche de fuite sans casse, débouchage, chauffe-eau, robinetterie et réfection
                  complète de salle d&apos;eau.
                </p>
                <Link href="/services?metier=PLOMBERIE" className="mt-6 inline-flex text-sm text-patine-clair hover:underline">Voir les prestations de plomberie →</Link>
              </article>
            </Reveal>
          </div>

          {services.length > 0 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, i) => (
                <Reveal key={service.id} delay={i * 60}>
                  <CarteService service={service} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <Separateur />

      {/* ------------------------------------------------------------ DIAGNOSTIC */}
      <section className="px-5 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="verre relative overflow-hidden p-8 sm:p-12">
            <div className="relative z-10 max-w-2xl">
              <p className="eyebrow">Diagnostic guidé</p>
              <h2 className="titre mt-4 text-3xl sm:text-4xl">Quel problème rencontrez-vous&nbsp;?</h2>
              <p className="mt-4 text-fumee">
                Quelques questions simples, une photo si vous pouvez, et nous savons déjà quel matériel charger
                dans le camion. Vous recevez un numéro de suivi à la fin.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/diagnostic?metier=ELECTRICITE" className="bouton bouton-primaire">
                  <IconeEclair className="h-4 w-4" /> Problème électrique
                </Link>
                <Link href="/diagnostic?metier=PLOMBERIE" className="bouton bouton-secondaire">
                  <IconeGoutte className="h-4 w-4" /> Problème de plomberie
                </Link>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-20 -top-16 h-72 w-72 rounded-full bg-cuivre/12 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-patine/12 blur-3xl" />
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- ENGAGEMENTS */}
      <section className="px-5 py-16" aria-labelledby="engagements">
        <div className="mx-auto max-w-6xl">
          <p className="eyebrow">Pourquoi nous choisir</p>
          <h2 id="engagements" className="titre mt-4 text-3xl sm:text-4xl">Quatre engagements tenus sur chaque chantier</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {engagements.map((item, i) => (
              <Reveal key={item.titre} delay={i * 70}>
                <div className="verre-clair h-full p-6">
                  <item.icone className="h-6 w-6 text-cuivre" />
                  <h3 className="titre mt-4 text-lg">{item.titre}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fumee">{item.texte}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- PROCESSUS */}
      <section className="px-5 py-16" aria-labelledby="processus">
        <div className="mx-auto max-w-6xl">
          <p className="eyebrow">Déroulé d&apos;une intervention</p>
          <h2 id="processus" className="titre mt-4 text-3xl sm:text-4xl">De l&apos;appel à la remise en service</h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {etapes.map((etape, index) => (
              <Reveal key={etape.titre} delay={index * 80}>
                <li className="relative border-t border-white/10 pt-5">
                  <span className="font-mono text-xs text-cuivre">0{index + 1}</span>
                  <h3 className="titre mt-2 text-lg">{etape.titre}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fumee">{etape.texte}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ----------------------------------------------------------- REALISATIONS */}
      {projets.length > 0 && (
        <section className="px-5 py-16" aria-labelledby="realisations">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Chantiers récents</p>
                <h2 id="realisations" className="titre mt-4 text-3xl sm:text-4xl">Réalisations</h2>
              </div>
              <Link href="/realisations" className="text-sm text-fumee hover:text-craie">Toute la galerie →</Link>
            </div>

            {comparatif?.beforeUrl && comparatif.afterUrl && (
              <div className="mt-10">
                <AvantApres avant={comparatif.beforeUrl} apres={comparatif.afterUrl} legende={`${comparatif.title} — ${comparatif.city}`} />
              </div>
            )}

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projets.map((projet) => (
                <Link key={projet.id} href={`/realisations#${projet.slug}`} className="verre group overflow-hidden">
                  {projet.coverUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={projet.coverUrl} alt={projet.title} className="h-48 w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                  )}
                  <div className="p-5">
                    <p className="font-mono text-[0.7rem] uppercase tracking-wider text-fumee">{projet.city}</p>
                    <h3 className="titre mt-1 text-lg">{projet.title}</h3>
                    <p className="mt-2 text-sm text-fumee">{projet.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ AVIS */}
      {avis.length > 0 && (
        <section className="px-5 py-16" aria-labelledby="avis">
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow">Ils nous ont fait confiance</p>
            <h2 id="avis" className="titre mt-4 text-3xl sm:text-4xl">Avis clients</h2>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {avis.map((a, i) => (
                <Reveal key={a.id} delay={i * 70}>
                  <blockquote className="verre-clair h-full p-6">
                    <Etoiles note={a.rating} />
                    <p className="mt-4 text-sm leading-relaxed text-craie/90">« {a.comment} »</p>
                    <footer className="mt-4 text-xs text-fumee">
                      {a.author}{a.city ? ` — ${a.city}` : ""}
                      {a.isDemo && <span className="ml-2 badge border-white/15 text-fumee">exemple</span>}
                    </footer>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ ZONE */}
      <section className="px-5 py-16" aria-labelledby="zone">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="eyebrow">Zone d&apos;intervention</p>
            <h2 id="zone" className="titre mt-4 text-3xl sm:text-4xl">Où nous nous déplaçons</h2>
            <p className="mt-4 text-fumee">
              Déplacement offert dans la zone ci-contre. Au-delà, appelez-nous : nous étudions la demande au cas par cas.
            </p>
            <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="bouton bouton-secondaire mt-6">
              <IconeTelephone className="h-4 w-4" /> Vérifier ma commune
            </a>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {s.zones.map((zone) => (
              <li key={zone} className="verre-clair flex items-center gap-2 px-4 py-3 text-sm">
                <IconePin className="h-4 w-4 text-patine" /> {zone}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------------- FAQ */}
      {faq.length > 0 && (
        <section className="px-5 py-16" aria-labelledby="faq">
          <div className="mx-auto max-w-4xl">
            <p className="eyebrow">Questions fréquentes</p>
            <h2 id="faq" className="titre mb-8 mt-4 text-3xl sm:text-4xl">Ce qu&apos;on nous demande le plus</h2>
            <FaqListe items={faq} />
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- APPEL FINAL */}
      <section className="px-5 py-20">
        <div className="verre relative mx-auto max-w-4xl overflow-hidden p-10 text-center sm:p-14">
          <h2 className="titre text-3xl sm:text-5xl">Un problème maintenant&nbsp;?</h2>
          <p className="mx-auto mt-4 max-w-xl text-fumee">
            Appelez pour une urgence, ou décrivez la panne en ligne si elle peut attendre quelques heures.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="bouton bouton-primaire">
              <IconeTelephone className="h-4 w-4" /> {s.phone}
            </a>
            <Link href="/diagnostic" className="bouton bouton-secondaire">Décrire mon problème</Link>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0">
            <Trace className="h-16 w-full opacity-60" anime={false} />
          </div>
        </div>
      </section>
    </>
  );
}
