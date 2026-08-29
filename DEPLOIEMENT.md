# Mettre le site en ligne

Deux chemins possibles. Le premier est le plus simple si vous n'avez pas de serveur.

---

## Option A — Vercel + base PostgreSQL hébergée (recommandé)

**Ce que vous devez faire vous-même** (comptes et clés, personne ne peut le faire à votre place) :

1. Créez un compte sur [github.com](https://github.com) et déposez-y ce dossier.
2. Créez un compte sur [vercel.com](https://vercel.com), puis « New Project » et choisissez votre dépôt.
3. Créez une base PostgreSQL gratuite chez [Neon](https://neon.tech) ou [Supabase](https://supabase.com). Copiez l'adresse de connexion (`postgresql://…`).
4. Dans `prisma/schema.prisma`, remplacez `provider = "sqlite"` par `provider = "postgresql"`.
5. Dans Vercel → Settings → Environment Variables, ajoutez :

   | Nom | Valeur |
   |---|---|
   | `DATABASE_URL` | l'adresse copiée à l'étape 3 |
   | `AUTH_SECRET` | une clé aléatoire (voir README, §1) |
   | `NEXT_PUBLIC_SITE_URL` | `https://votre-domaine.com` |

6. Lancez le déploiement. La commande `npm run build` applique les migrations automatiquement.
7. Une fois en ligne, créez votre compte propriétaire depuis votre ordinateur :

   ```bash
   DATABASE_URL="postgresql://…" npm run db:seed
   ```

   Le mot de passe s'affiche une seule fois. Connectez-vous sur `https://votre-domaine.com/admin`
   et changez-le immédiatement.

**Attention aux photos.** Sur Vercel, le disque est réinitialisé à chaque déploiement :
les photos envoyées par les clients seraient perdues. Deux solutions :
soit vous branchez un stockage externe (Vercel Blob, Cloudinary, S3) en modifiant
`src/app/api/upload/route.ts`, soit vous choisissez l'option B ci-dessous, où le
disque est permanent.

---

## Option B — Votre propre serveur, avec Docker

Sur un serveur Linux (VPS à quelques euros par mois) :

```bash
git clone <votre-depot> && cd cuivre-et-courant
cp .env.example .env
# Renseignez AUTH_SECRET, POSTGRES_PASSWORD et NEXT_PUBLIC_SITE_URL dans .env
docker compose up -d --build
docker compose exec site npx prisma migrate deploy
docker compose exec site npm run db:seed
```

Le site tourne sur le port 3000. Les photos et la base sont dans des volumes
Docker : elles survivent aux redémarrages et aux mises à jour.

**HTTPS** : placez un serveur web devant (Caddy est le plus simple, il obtient
le certificat tout seul). Fichier `Caddyfile` :

```
votre-domaine.com {
    reverse_proxy localhost:3000
}
```

Le site n'est complet en sécurité qu'en HTTPS : le cookie de session n'est
transmis en mode sécurisé que dans ce cas.

---

## Après la mise en ligne

1. **Changez le mot de passe** dans /admin → Mon compte.
2. **Supprimez les avis de démonstration** dans /admin → Avis.
3. Remplissez vos vraies coordonnées dans /admin → Paramètres.
4. Complétez les mentions légales.
5. Déclarez le site à Google : [search.google.com/search-console](https://search.google.com/search-console), puis envoyez `https://votre-domaine.com/sitemap.xml`.
6. Créez ou reliez votre fiche Google Business : c'est ce qui apporte le plus d'appels en local.
7. Programmez une sauvegarde de la base (README, §7).

---

## Mettre à jour le site plus tard

```bash
git pull
npm install
npx prisma migrate deploy
npm run build
```

En Docker : `docker compose up -d --build`.
