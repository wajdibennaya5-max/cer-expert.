/**
 * Initialisation de la base.
 * - Cree (ou met a jour) le compte proprietaire.
 * - Installe un jeu de contenu de demonstration, clairement identifie.
 *
 * Le mot de passe n'est jamais ecrit dans le code ni dans la base en clair :
 * il est lu depuis .env, ou genere aleatoirement puis affiche UNE SEULE FOIS.
 *
 * Lancement : npm run db:seed
 */
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const services = [
  // ------------------------------------------------------------ ELECTRICITE
  { slug: "depannage-electrique", trade: "ELECTRICITE", icon: "bolt", emergency: true, position: 1,
    title: "Dépannage électrique",
    excerpt: "Plus de courant, disjoncteur qui saute, prise morte : diagnostic et remise en service.",
    description: "Une coupure n'a jamais une seule cause possible. Nous remontons la chaîne dans l'ordre : compteur, disjoncteur général, différentiels, puis circuit par circuit.\n\nLe diagnostic est facturé au forfait et déduit de la réparation si vous nous la confiez. Vous savez donc ce que vous payez avant que nous ouvrions le tableau.",
    problems: "Panne totale sur tout le logement\nDisjoncteur qui saute dès qu'on branche un appareil\nDifférentiel qui déclenche sans raison apparente\nPrises ou circuits morts",
    benefits: "Recherche de panne à la pince ampèremétrique et au testeur d'isolement\nRemise en service le jour même dans la majorité des cas\nCompte rendu écrit de la cause trouvée\nGarantie 2 ans sur la main-d'œuvre" },
  { slug: "tableau-electrique", trade: "ELECTRICITE", icon: "shield", emergency: false, position: 2,
    title: "Tableau électrique et protections",
    excerpt: "Remplacement, mise aux normes, ajout de circuits et repérage complet.",
    description: "Un tableau ancien protège les câbles, pas toujours les personnes. Nous remplaçons l'ensemble par un tableau à différentiels adaptés, avec un circuit par usage et un repérage lisible.\n\nL'installation est testée circuit par circuit et vous repartez avec un schéma à jour collé à l'intérieur de la porte.",
    problems: "Tableau à fusibles à broches\nAbsence de différentiel 30 mA\nCircuits surchargés ou non repérés\nAjout d'une pièce, d'une cuisine ou d'une borne de recharge",
    benefits: "Différentiels adaptés aux usages réels\nRepérage clair de chaque circuit\nContrôle de continuité de terre\nSchéma remis en fin de chantier" },
  { slug: "recherche-de-panne", trade: "ELECTRICITE", icon: "tools", emergency: true, position: 3,
    title: "Recherche de panne",
    excerpt: "Défaut d'isolement, court-circuit intermittent, fuite à la terre : on isole la cause.",
    description: "Les pannes intermittentes sont les plus coûteuses quand on les traite au hasard. Nous procédons par isolement successif des circuits, mesure d'isolement et contrôle des connexions chaudes.",
    problems: "Déclenchement aléatoire du différentiel\nÉchauffement d'une prise ou d'une borne\nPanne qui revient après une réparation\nInstallation ancienne jamais contrôlée",
    benefits: "Mesure d'isolement circuit par circuit\nContrôle thermique des connexions\nRapport écrit avec les valeurs relevées" },
  { slug: "prises-interrupteurs", trade: "ELECTRICITE", icon: "bolt", emergency: false, position: 4,
    title: "Prises et interrupteurs",
    excerpt: "Ajout, déplacement ou remplacement d'appareillage, avec ou sans saignée.",
    description: "Ajout de prises dans une pièce mal équipée, passage en va-et-vient, remplacement d'un appareillage vieilli. Nous travaillons en encastré ou en goulotte selon ce que permet le mur.",
    problems: "Trop peu de prises, multiprises en cascade\nAppareillage jauni ou cassé\nInterrupteur mal placé\nBesoin de prises commandées",
    benefits: "Appareillage de marque, série au choix\nRemise en état des enduits après saignée\nCircuits protégés au calibre correct" },
  { slug: "eclairage-interieur", trade: "ELECTRICITE", icon: "bolt", emergency: false, position: 5,
    title: "Éclairage intérieur",
    excerpt: "Points lumineux, spots, variateurs et scénarios d'éclairage.",
    description: "L'éclairage se conçoit pièce par pièce : lumière générale, lumière de travail, lumière d'ambiance. Nous posons les points, les commandes et les variateurs compatibles avec vos sources.",
    problems: "Pièce sombre ou mal éclairée\nSpots qui grésillent ou clignotent\nVariateur incompatible avec des LED\nPlafond à percer sans abîmer l'isolation",
    benefits: "Étude simple des besoins par pièce\nSources LED de température de couleur cohérente\nVariateurs réellement compatibles" },
  { slug: "eclairage-exterieur", trade: "ELECTRICITE", icon: "bolt", emergency: false, position: 6,
    title: "Éclairage extérieur",
    excerpt: "Façade, allée, jardin : alimentation enterrée, détection et minuterie.",
    description: "Le principal enjeu en extérieur est l'étanchéité et la protection des circuits. Nous utilisons du matériel d'indice adapté et une protection différentielle dédiée.",
    problems: "Allée ou entrée non éclairée\nProjecteur hors service ou pris par l'humidité\nBesoin de détection de présence\nAlimentation à tirer jusqu'au portail",
    benefits: "Matériel d'indice de protection adapté\nCircuit extérieur dédié et protégé\nRéglage de la détection sur place" },
  { slug: "mise-aux-normes", trade: "ELECTRICITE", icon: "shield", emergency: false, position: 7,
    title: "Mise aux normes",
    excerpt: "Mise en sécurité d'une installation ancienne, avant vente ou location.",
    description: "Nous partons de l'état réel de l'installation, listons les écarts par ordre de danger, et traitons d'abord ce qui protège les personnes : terre, différentiels, liaisons équipotentielles.",
    problems: "Installation sans terre\nSalle d'eau non protégée\nVente ou location à préparer\nDiagnostic défavorable à corriger",
    benefits: "Liste des écarts classée par priorité\nDevis détaillé poste par poste\nContrôle final et valeurs relevées" },
  { slug: "renovation-electrique", trade: "ELECTRICITE", icon: "tools", emergency: false, position: 8,
    title: "Rénovation électrique complète",
    excerpt: "Refonte totale de l'installation, du tableau à la dernière prise.",
    description: "Sur une rénovation complète, tout est repris : tableau, câblage, appareillage, éclairage, et le repérage. Le chantier est planifié pour limiter les coupures si le logement reste occupé.",
    problems: "Installation de plus de 25 ans\nRénovation lourde du logement\nCâblage en fils sans gaine\nPuissance insuffisante",
    benefits: "Planning de chantier écrit\nCoupures annoncées à l'avance\nEssais complets avant remise\nGarantie 2 ans sur la main-d'œuvre" },

  // -------------------------------------------------------------- PLOMBERIE
  { slug: "reparation-fuite", trade: "PLOMBERIE", icon: "drop", emergency: true, position: 1,
    title: "Réparation de fuite",
    excerpt: "Fuite visible sur tuyau, raccord, robinet ou chauffe-eau : arrêt et réparation.",
    description: "La première action est toujours de stopper l'eau. Ensuite nous réparons ou remplaçons la partie défaillante, en cuivre, multicouche ou PER selon l'installation existante.",
    problems: "Goutte à goutte sous un évier\nRaccord qui suinte\nTuyau percé\nFuite au groupe de sécurité",
    benefits: "Arrêt de la fuite dès l'arrivée\nRéparation adaptée au matériau en place\nContrôle en pression avant de partir" },
  { slug: "recherche-de-fuite", trade: "PLOMBERIE", icon: "drop", emergency: true, position: 2,
    title: "Recherche de fuite",
    excerpt: "Tache au plafond, compteur qui tourne, surconsommation : localisation avant de casser.",
    description: "Nous localisons avant de démolir : mise en pression, isolement des circuits, écoute et contrôle d'humidité. L'objectif est d'ouvrir au bon endroit, une seule fois.",
    problems: "Compteur qui tourne toutes vannes fermées\nTache d'humidité qui s'étend\nFacture d'eau anormale\nSol chaud sur un plancher chauffant",
    benefits: "Localisation avant travaux destructifs\nRapport avec la zone identifiée\nDevis de réparation dans la foulée" },
  { slug: "debouchage", trade: "PLOMBERIE", icon: "drop", emergency: true, position: 3,
    title: "Débouchage de canalisation",
    excerpt: "Évier, douche, WC ou colonne : débouchage mécanique et contrôle d'écoulement.",
    description: "Nous privilégions le furet et le débouchage mécanique, qui n'abîment pas les canalisations, plutôt que les produits chimiques. Si le bouchon se reforme, la cause est souvent en amont : nous le disons.",
    problems: "Évier qui se vide lentement\nDouche qui refoule\nWC bouché\nOdeurs remontant des siphons",
    benefits: "Débouchage mécanique sans produit agressif\nContrôle de l'écoulement après intervention\nAvis honnête si le problème est structurel" },
  { slug: "chauffe-eau", trade: "PLOMBERIE", icon: "clock", emergency: false, position: 4,
    title: "Chauffe-eau",
    excerpt: "Remplacement, détartrage, groupe de sécurité et résistance.",
    description: "Un chauffe-eau qui ne chauffe plus n'est pas toujours à remplacer : résistance, thermostat ou entartrage se traitent séparément. Nous vous donnons le coût des deux options avant de décider.",
    problems: "Plus d'eau chaude\nEau tiède ou vite froide\nFuite au groupe de sécurité\nBruit de bouillonnement",
    benefits: "Comparaison réparation / remplacement chiffrée\nDétartrage et remplacement d'anode\nÉvacuation de l'ancien appareil" },
  { slug: "robinetterie", trade: "PLOMBERIE", icon: "tools", emergency: false, position: 5,
    title: "Robinetterie et mitigeurs",
    excerpt: "Remplacement, réparation de fuite, réglage de débit et de température.",
    description: "Un mitigeur qui goutte se répare souvent par une cartouche. Quand le remplacement s'impose, nous vérifions l'entraxe et l'état des flexibles avant de poser.",
    problems: "Robinet qui goutte\nMitigeur dur à manœuvrer\nEau qui reste froide ou brûlante\nCalcaire visible sur l'appareillage",
    benefits: "Réparation par cartouche quand c'est possible\nRemplacement des flexibles et joints\nRéglage de la température de confort" },
  { slug: "wc-sanitaires", trade: "PLOMBERIE", icon: "drop", emergency: false, position: 6,
    title: "WC et sanitaires",
    excerpt: "Pose, remplacement, chasse d'eau, lavabo, receveur de douche.",
    description: "Pose de WC suspendu ou au sol, remplacement de mécanisme de chasse, installation de lavabo et de receveur. Le raccordement à l'évacuation est vérifié en pente et en étanchéité.",
    problems: "Chasse qui fuit en continu\nWC instable ou fissuré\nLavabo à remplacer\nReceveur de douche à poser",
    benefits: "Dépose et évacuation de l'ancien appareil\nÉtanchéité contrôlée à l'eau\nFinitions silicone propres" },
  { slug: "installation-sanitaire", trade: "PLOMBERIE", icon: "tools", emergency: false, position: 7,
    title: "Installation sanitaire complète",
    excerpt: "Création de salle d'eau, alimentation et évacuations neuves.",
    description: "Création complète : alimentation en eau froide et chaude, évacuations en pente correcte, ventilation, puis pose des appareils. Le chantier est coordonné avec le carrelage.",
    problems: "Création d'une salle d'eau\nDéplacement d'un point d'eau\nRénovation complète de sanitaires\nAjout d'une buanderie",
    benefits: "Plan d'alimentation et d'évacuation avant travaux\nEssais en pression\nCoordination avec les autres corps de métier" },
  { slug: "canalisations", trade: "PLOMBERIE", icon: "drop", emergency: false, position: 8,
    title: "Canalisations",
    excerpt: "Remplacement de colonnes, reprise de réseau, passage en multicouche.",
    description: "Remplacement de canalisations vieillissantes, en apparent ou en encastré. Nous conservons ce qui est sain et remplaçons ce qui l'exige, plutôt que de tout refaire par principe.",
    problems: "Canalisations en plomb ou acier corrodé\nBaisse de pression généralisée\nFuites à répétition\nEau colorée au premier tirage",
    benefits: "État des lieux avant devis\nRemplacement ciblé, sans excès\nEssais en pression du réseau" },
];

const faqs = [
  { question: "Intervenez-vous le soir et le week-end ?", answer: "Oui pour les urgences : fuite, coupure totale, odeur de brûlé. Une majoration s'applique en dehors des horaires habituels et vous est annoncée avant le déplacement." },
  { question: "Le déplacement est-il payant ?", answer: "Il est offert dans la zone d'intervention affichée sur le site. Au-delà, nous vous annonçons le montant avant de nous engager." },
  { question: "Comment se passe le paiement ?", answer: "Le montant est annoncé avant le début des travaux. Le règlement se fait à la fin de l'intervention, avec facture détaillée." },
  { question: "Que se passe-t-il si le problème revient ?", answer: "La main-d'œuvre est garantie 2 ans. Si la panne réapparaît sur ce que nous avons réparé, nous revenons sans frais." },
  { question: "Pouvez-vous intervenir en location ?", answer: "Oui. Nous facturons la personne qui commande l'intervention, propriétaire ou locataire, et pouvons adresser directement le devis au propriétaire." },
  { question: "Faut-il être présent pendant l'intervention ?", answer: "Une personne majeure doit être sur place à l'arrivée et au moment des essais. Entre les deux, votre présence n'est pas obligatoire." },
];

const projets = [
  { slug: "renovation-tableau-villa", title: "Remplacement complet d'un tableau électrique", trade: "ELECTRICITE",
    summary: "Tableau à fusibles remplacé par une installation à différentiels, circuits séparés et repérés.",
    description: "Installation d'origine sans différentiel 30 mA, circuits mélangés et repérage absent. Le tableau a été entièrement redéployé, chaque usage a reçu son circuit, et l'ensemble a été testé avant remise du schéma.",
    city: "Ariana", durationDays: 2, position: 1,
    servicesDone: ["Dépose de l'ancien tableau", "Pose d'un tableau à différentiels", "Séparation des circuits", "Repérage et schéma"],
    coverUrl: "/demo/tableau-apres.svg", beforeUrl: "/demo/tableau-avant.svg", afterUrl: "/demo/tableau-apres.svg" },
  { slug: "salle-eau-complete", title: "Réfection complète d'une salle d'eau", trade: "PLOMBERIE",
    summary: "Alimentations et évacuations refaites, douche à l'italienne, meuble vasque et sèche-serviettes.",
    description: "Canalisations acier corrodées remplacées par du multicouche, évacuations reprises en pente correcte, receveur extra-plat posé et étanchéité contrôlée avant carrelage.",
    city: "La Marsa", durationDays: 5, position: 2,
    servicesDone: ["Dépose complète", "Alimentation multicouche", "Évacuations neuves", "Pose des appareils"],
    coverUrl: "/demo/salle-eau-apres.svg", beforeUrl: "/demo/salle-eau-avant.svg", afterUrl: "/demo/salle-eau-apres.svg" },
];

// Avis EXEMPLES : marques isDemo = true, jamais presentes comme de vrais clients.
const avis = [
  { author: "Client de démonstration 1", city: "Ariana", rating: 5, comment: "Exemple d'avis fourni avec la démonstration. Remplacez-le par de vrais avis depuis l'espace propriétaire." },
  { author: "Client de démonstration 2", city: "Tunis", rating: 5, comment: "Exemple d'avis fourni avec la démonstration. Il est identifié comme tel sur le site tant que vous ne l'avez pas supprimé." },
  { author: "Client de démonstration 3", city: "La Marsa", rating: 4, comment: "Exemple d'avis fourni avec la démonstration. Supprimez-le avant la mise en ligne." },
];

async function main() {
  // ---------------------------------------------------------- Compte proprietaire
  const email = (process.env.SEED_ADMIN_EMAIL ?? "proprietaire@exemple.tn").toLowerCase();
  const nom = process.env.SEED_ADMIN_NAME ?? "Propriétaire";
  const fourni = process.env.SEED_ADMIN_PASSWORD?.trim();
  // Mot de passe aleatoire si aucun n'est fourni : rien n'est jamais code en dur.
  const motDePasse = fourni && fourni.length >= 10 ? fourni : randomBytes(12).toString("base64url");

  const existant = await prisma.admin.findUnique({ where: { email } });
  await prisma.admin.upsert({
    where: { email },
    create: { email, name: nom, passwordHash: await bcrypt.hash(motDePasse, 12), role: "OWNER" },
    update: existant ? {} : { passwordHash: await bcrypt.hash(motDePasse, 12) },
  });

  // ------------------------------------------------------------------- Contenu
  for (const service of services) {
    await prisma.service.upsert({ where: { slug: service.slug }, create: service, update: service });
  }

  for (const projet of projets) {
    const donnees = { ...projet, servicesDone: JSON.stringify(projet.servicesDone), gallery: "[]" };
    await prisma.project.upsert({ where: { slug: projet.slug }, create: donnees, update: donnees });
  }

  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({ data: faqs.map((f, i) => ({ ...f, position: i })) });
  }

  if ((await prisma.review.count()) === 0) {
    await prisma.review.createMany({ data: avis.map((a) => ({ ...a, published: true, isDemo: true })) });
  }

  console.log("\n--------------------------------------------------------------");
  console.log("Base initialisée.");
  console.log(`  Prestations : ${services.length}   Réalisations : ${projets.length}`);
  if (existant) {
    console.log(`\n  Le compte ${email} existe déjà : mot de passe inchangé.`);
  } else {
    console.log("\n  COMPTE PROPRIÉTAIRE — notez ces informations maintenant,");
    console.log("  le mot de passe ne sera plus jamais affiché :");
    console.log(`\n     Adresse   : ${email}`);
    console.log(`     Mot de passe : ${motDePasse}`);
    console.log("\n  Changez-le dès votre première connexion : /admin/profil");
  }
  console.log("--------------------------------------------------------------\n");
}

main()
  .catch((error) => { console.error(error); process.exit(1); })
  .finally(() => prisma.$disconnect());
