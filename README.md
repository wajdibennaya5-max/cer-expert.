# Cuivre & Courant — site professionnel électricité & plomberie

Site vitrine complet **et** espace propriétaire, prêt à être mis en ligne.
Vous administrez tout depuis `/admin` : services, demandes, devis, rendez-vous,
réalisations, avis, messages et informations de l'entreprise. Aucune ligne de code
à toucher pour faire vivre le site au quotidien.

---

## 1. Démarrer en 5 minutes

Il vous faut **Node.js 20 ou plus** ([nodejs.org](https://nodejs.org)) et une base
**PostgreSQL** — gratuite chez [Neon](https://neon.tech) ou [Supabase](https://supabase.com)
(quelques clics, aucune carte bancaire requise).
Ouvrez un terminal dans ce dossier et tapez, dans l'ordre :

```bash
npm install                 # installe les dépendances
cp .env.example .env        # crée votre fichier de configuration
```

Ouvrez `.env` et remplacez `DATABASE_URL` par l'adresse de connexion de votre
base PostgreSQL, puis la valeur de `AUTH_SECRET` par une clé aléatoire.
Pour en générer une :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Puis :

```bash
npm run setup               # crée la base et le contenu de démonstration
npm run dev                 # démarre le site
```

Le site est sur **http://localhost:3000**, l'administration sur **/admin**.

> `npm run setup` affiche **une seule fois** votre mot de passe propriétaire dans
> le terminal. Notez-le. Il n'est stocké nulle part en clair et n'est jamais
> réaffiché. Vous pourrez le changer dans **Mon compte**.

---

## 2. Ce qu'il faut modifier avant la mise en ligne

Tout se fait dans **/admin → Paramètres du site**, sans toucher au code :

| À remplacer | Où |
|---|---|
| Nom de l'entreprise, accroche, horaires | Paramètres → Votre activité |
| Téléphone, WhatsApp, e-mail, adresse, zone | Paramètres → Contact |
| Chiffres clés de la page d'accueil | Paramètres → Urgences et chiffres |
| Jours travaillés et créneaux de rendez-vous | Paramètres → Réservation |
| Titre et description Google | Paramètres → Référencement |
| Prestations et leurs textes | Services |
| Chantiers et photos avant/après | Réalisations |
| **Avis de démonstration (à supprimer)** | Avis |
| Mentions légales | `src/app/(site)/mentions-legales/page.tsx` |

Les valeurs de repli se trouvent dans `src/config/site.ts`, toutes marquées `[DEMO]`.

---

## 3. Ce que contient le projet

```
prisma/schema.prisma      Modèle de données (13 tables) et migrations
prisma/seed.ts            Compte propriétaire + contenu de démonstration
src/app/(site)/           Pages publiques
src/app/admin/            Espace propriétaire (protégé)
src/app/api/              API : formulaires, administration, envoi de photos
src/components/           Interface réutilisable
src/components/admin/     Interface de l'administration
src/lib/                  Base, authentification, validation, sécurité
src/config/site.ts        Réglages par défaut, modifiables dans /admin
src/middleware.ts         Blocage de /admin sans session valide
```

**Technologies** : Next.js 15 (App Router, React 19, TypeScript), Prisma,
PostgreSQL, Tailwind CSS 4, zod pour la validation, jose + bcrypt
pour l'authentification. Aucune dépendance payante, aucun service tiers obligatoire.

---

## 4. Fonctionnalités

**Côté visiteur**
- Page d'accueil avec chiffres, engagements, processus, réalisations, avis, FAQ
- Pages de prestations, une page dédiée par service (bon pour Google)
- **Diagnostic guidé** en 8 étapes avec photos, urgence et numéro de suivi
- Demande de devis avec photos
- **Réservation de rendez-vous** : seuls les créneaux réellement libres s'affichent
- Galerie avec **curseur avant/après**
- Contact : formulaire, appel direct, WhatsApp, barre d'actions fixe sur mobile

**Côté propriétaire (`/admin`)**
- Tableau de bord : nouvelles demandes, urgences, devis, rendez-vous du jour
- Demandes et devis : filtres, changement de statut, notes internes, photos client
- Rendez-vous groupés par jour, annulation qui libère le créneau
- Clients regroupés automatiquement par numéro de téléphone
- Services, réalisations et avis : ajout, modification, suppression
- Paramètres du site et changement de mot de passe

---

## 5. Sécurité mise en place

- Mots de passe hachés avec bcrypt (coût 12). Aucun mot de passe en clair, nulle part.
- Session signée (JWT HS256) dans un cookie `httpOnly`, `sameSite=lax`, `secure` en production, valable 8 h.
- `/admin` bloqué par le middleware **et** chaque route API revérifie la session.
- Validation zod côté serveur sur **toutes** les entrées, en plus du navigateur.
- Limitation de débit : 5 tentatives de connexion par quart d'heure, 5 envois de formulaire par 10 minutes et par adresse IP.
- Champ piège anti-robot sur chaque formulaire public.
- Envoi de photos : taille limitée à 5 Mo, **signature binaire vérifiée** (le type déclaré par le navigateur n'est pas cru), nom de fichier régénéré.
- En-têtes HTTP : CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, HSTS en production.
- Messages d'erreur neutres : le détail va dans les journaux du serveur, jamais au visiteur.
- Requêtes SQL passées par Prisma : pas de concaténation, donc pas d'injection.

Aucun système n'est inviolable. Ce qui est ci-dessus correspond aux pratiques
attendues d'un site professionnel ; ce qui reste de votre côté : un mot de passe
long, des sauvegardes, et les mises à jour (`npm audit`, `npm update`).

---

## 6. Notifications par e-mail (facultatif)

Le projet enregistre tout en base et affiche les demandes dans l'administration.
Pour recevoir en plus un e-mail à chaque demande, ajoutez un service d'envoi
(Resend, Brevo, SMTP…) aux endroits marqués `Point d'extension` dans
`src/app/api/interventions/route.ts` et `src/app/api/devis/route.ts`.

---

## 7. Sauvegardes

- **Base PostgreSQL** : `pg_dump -Fc "$DATABASE_URL" > sauvegarde.dump`
- Les photos envoyées sont dans `public/uploads/` : à sauvegarder aussi.

---

## 8. Commandes utiles

| Commande | Effet |
|---|---|
| `npm run dev` | Site en développement |
| `npm run build` puis `npm start` | Site en production |
| `npm run setup` | Crée la base et le contenu de démonstration |
| `npm run db:studio` | Ouvre une interface pour consulter la base |
| `npm run typecheck` | Vérifie les types TypeScript |
| `npm run db:seed` | Recrée un mot de passe propriétaire si le compte n'existe plus |

La mise en ligne est détaillée dans **DEPLOIEMENT.md**.
