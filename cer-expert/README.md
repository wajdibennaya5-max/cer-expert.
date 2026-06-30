# CER Expert

Application de gestion de chantier photovoltaïque — Next.js 15 (App Router) +
Convex, avec authentification par code OTP, journal de chantier journalier,
pointage d'équipe et génération/envoi automatique de rapports PDF.

## Arborescence

```
cer-expert/
├── app/                       # Routes Next.js (App Router)
│   ├── login/                 # Connexion par OTP (2 étapes)
│   ├── register/              # Inscription
│   ├── dashboard/              # Liste des projets (CRUD) + détail/analytique
│   │   └── [projectId]/
│   ├── journal/[projectId]/   # Rapport journalier (Journal de chantier)
│   └── pointage/               # Grille de présence mensuelle
├── components/
│   ├── ui/                    # AppShell (navigation)
│   ├── auth/                  # AuthShell, OtpInput, RequireAuth
│   ├── dashboard/              # ProjectCard, ProjectFormModal, ProjectAnalytics
│   ├── journal/                # WeatherCard, TimesheetTable, SignatureButton, ...
│   └── pointage/                # PointageGrid
├── convex/
│   ├── schema.ts               # Schéma complet (users, projects, journalReports, ...)
│   ├── auth.ts                  # OTP : register / requestOtp / verifyOtp / sessions
│   ├── emails.ts                 # Actions Resend + React Email (OTP, rapport)
│   ├── projects.ts, workers.ts, tasks.ts, journal.ts, pointage.ts, users.ts
│   ├── reports.ts                # Action : génère le PDF + envoie l'email
│   └── ai.ts                      # Action : paragraphe "Remarques" via l'API Anthropic
├── emails/                     # Templates React Email (OtpEmail, ReportEmail)
├── lib/
│   ├── constants/               # tasks.ts (C1-C46), workers.ts (équipe) — extraits des Excel
│   ├── pdf/ReportDocument.tsx   # Mise en page PDF (@react-pdf/renderer)
│   ├── openMeteo.ts             # Météo GPS (Open-Meteo, sans clé)
│   └── utils.ts
└── hooks/useAuth.tsx            # Contexte de session (token OTP en localStorage)
```

## Données réelles intégrées

Les fichiers `lib/constants/tasks.ts` et `lib/constants/workers.ts`
contiennent les données extraites des deux fichiers Excel fournis :

- **`tasks.ts`** : les 46 codes tâches (C1 → C46) avec libellé et unité,
  copiés depuis la feuille « Codes de taches » de
  `Feuille_de_saisie_Wajdi_Ben_Naya_P05-F03.xlsx`. Ils servent de seed à la
  table Convex `taskCodes` et alimentent le VLOOKUP Code → Tâche du Journal.
- **`workers.ts`** : les 12 ouvriers de l'équipe permanente, extraits de
  `Pointage_CER_2025-2026.xlsx`. Ils servent de seed à la table `workers`.

Ces seeds s'exécutent automatiquement (et sans danger en cas de répétition)
à la première connexion authentifiée — voir `components/auth/RequireAuth.tsx`.

## Prérequis

- Node.js ≥ 18
- Un compte [Convex](https://convex.dev) (gratuit pour démarrer)
- Un compte [Resend](https://resend.com) pour l'envoi d'email (OTP + rapports)
- Une clé API [Anthropic](https://console.anthropic.com) (optionnelle — pour
  la génération IA du paragraphe "Remarques" ; sans clé, la note brute de
  l'utilisateur est utilisée telle quelle dans le PDF)

## Installation

```bash
npm install
```

## Démarrage en local

Deux process séparés sont nécessaires (Convex + Next.js) :

```bash
# Terminal 1 — démarre le backend Convex et génère convex/_generated/
npx convex dev
```

La première exécution vous guide pour créer/lier un projet Convex et écrit
automatiquement `NEXT_PUBLIC_CONVEX_URL` dans `.env.local`.

```bash
# Terminal 2 — variables d'environnement pour les emails et l'IA
npx convex env set RESEND_API_KEY re_xxxxxxxx
npx convex env set REPORT_RECIPIENT_EMAILS wajdibennaya68@gmail.com,wajdibennaya5@gmail.com
npx convex env set ANTHROPIC_API_KEY sk-ant-xxxxxxxx   # optionnel

# Terminal 2 (suite) — démarre Next.js
npm run dev
```

Ouvrez `http://localhost:3000`. La première inscription crée votre compte ;
le code OTP est envoyé par email via Resend (configurez un domaine
expéditeur vérifié dans Resend, ou utilisez le domaine de test fourni par
Resend pour le développement).

> **Important** — `convex/_generated/` est généré automatiquement par
> `npx convex dev` et n'est pas versionné (voir `.gitignore`). Le projet ne
> compile pas tant que cette commande n'a pas été lancée au moins une fois.

## Déploiement

### Convex Cloud (backend)

```bash
npx convex deploy
```

Pensez à reporter les mêmes variables d'environnement
(`RESEND_API_KEY`, `REPORT_RECIPIENT_EMAILS`, `ANTHROPIC_API_KEY`) sur le
déploiement de production via le [dashboard Convex](https://dashboard.convex.dev)
ou `npx convex env set --prod`.

### Vercel (frontend)

1. Importez le dépôt dans Vercel.
2. Définissez `NEXT_PUBLIC_CONVEX_URL` sur l'URL de votre déploiement Convex
   **de production** (différente de l'URL `dev`).
3. Déployez — `next build` fonctionne directement, aucune configuration
   supplémentaire requise.

## Modules fonctionnels

- **Authentification** : inscription (email, nom, prénom, rôle) puis
  connexion par code OTP à 6 chiffres (10 min de validité), session stockée
  côté client et vérifiée à chaque requête Convex.
- **Dashboard** : CRUD complet des projets (code, nom, localisation, kWc),
  vue détaillée par projet avec taux de rapports validés, taux de
  productivité et graphique des heures travaillées par jour.
- **Journal de chantier** : un document par (projet, date), reproduisant
  fidèlement la structure de l'Excel d'origine — météo (4 booléens),
  températures, état du terrain, deux types d'arrêt de travail, feuille de
  temps avec VLOOKUP code→tâche, approvisionnement, quantités, visites,
  notes HSE, remarques (avec génération IA optionnelle), signature
  biométrique simulée, et bouton « Valider et envoyer par mail » qui génère
  un PDF stylé et l'envoie aux adresses configurées.
- **Pointage** : grille mensuelle ouvriers × jours, clic pour faire
  défiler Présent → Absent → Congé/JF (puis retour à vide), gestion légère
  de l'équipe (ajout, désactivation).

## Notes de simplification assumées

- La signature biométrique est une **simulation visuelle** (scan
  d'empreinte animé) — aucune capture biométrique réelle n'est effectuée,
  conformément à la demande initiale.
- Le calcul de "Barre de progression" dans l'analytique projet utilise la
  proportion de rapports journaliers validés/envoyés, faute d'une quantité
  cible par projet dans les données source pour calculer un avancement
  physique exact.
- L'autosauvegarde des champs texte se fait au `blur` (perte de focus)
  plutôt qu'à chaque frappe, pour limiter les appels réseau ; les
  sélecteurs et cases à cocher sauvegardent immédiatement.
