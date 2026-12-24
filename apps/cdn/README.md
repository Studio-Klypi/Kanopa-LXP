# Kanopa CDN — Worker de diffusion des fichiers privés

Vérifie la signature HMAC produite par l'API (`SignedUrlUtils.buildPrivateUrl`),
puis diffuse l'objet depuis le bucket R2 privé avec prise en charge de
Range/requêtes conditionnelles. Les assets publics ne passent jamais par ce
Worker — ils sont servis directement depuis le domaine personnalisé du
bucket public.

## 0. Domaine : `kanopa.app` reste chez OVH, pas de domaine personnalisé pour l'instant

Les Custom Domains R2 et les routes de Worker exigent une zone active sur
Cloudflare. Déléguer uniquement un sous-domaine (sans toucher au reste de
`kanopa.app`) demande un plan **Enterprise** — pas disponible sur
Free/Pro/Business. Migrer tout `kanopa.app` vers les nameservers Cloudflare
est possible sur Free, mais c'est une opération sensible (tous les
enregistrements mail — MX, SPF, DKIM, DMARC — tournent chez OVH/Zimbra et
doivent être recréés à l'identique avant de basculer, sous peine de couper
le courrier).

Pour l'instant, on évite ces deux options et on utilise les URL gratuites
fournies par Cloudflare lui-même, qui ne nécessitent **aucune** modification
DNS chez OVH :

- bucket public → **Public Development URL** (`pub-<id>.r2.dev`), étape 3
- Worker → sous-domaine **`workers.dev`**, étape 5

Quand le budget pour l'option Enterprise sera validé côté sales Cloudflare,
on pourra passer à de vrais domaines personnalisés (`files.kanopa.app`,
`cdn.kanopa.app`, etc.) sans changer une ligne de code ailleurs que
`wrangler.toml` et les deux variables d'env `PUBLIC_FILES_BASE_URL` /
`FILES_BASE_URL`.

## 1. Créer les buckets R2

Dashboard → R2 → Create bucket, deux fois :

- `kanopa-private` (production) / `kanopa-private-staging` (staging)
- `kanopa-public` (production) / `kanopa-public-staging` (staging)

**Localisation** : pour des utilisateurs en Europe, choisis **Location
Hint: Eastern Europe (EEUR)** (ou Western Europe, `WEUR`, si l'essentiel du
trafic est en France/Ouest) à la création du bucket — R2 n'a pas de "région
EU" explicite comme S3, mais le location hint oriente où vit la copie
principale du bucket, et le choix automatique peut sinon atterrir hors UE.
Si la résidence des données (RGPD) compte plus que la latence, utilise
plutôt l'option **Jurisdiction: EU** — elle restreint le stockage et le
traitement à l'infrastructure UE, au prix d'une latence légèrement plus
élevée.

## 2. CORS sur chaque bucket

Nécessaire pour que le navigateur puisse faire un `PUT` direct vers l'URL
présignée depuis `putFile()` de `useAssetUpload`. Dashboard → bucket →
Settings → CORS Policy :

```json
[
  {
    "AllowedOrigins": [
      "https://*.kanopa.app",
      "https://*.staging.kanopa.app",
      "http://*.localhost:3003",
      "http://*.localhost:3001"
    ],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type", "content-length", "x-amz-meta-filename"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

Builder et admin sont des apps clientes servies sous la même origine que
l'organisation (`{alias}.kanopa.app/builder`, `{alias}.kanopa.app/admin`,
même schéma sur `staging.kanopa.app`) — le CORS ne vérifie que le
schéma+hôte, pas le chemin, donc un seul wildcard par environnement couvre
les deux apps et tous les alias d'organisation ; pas besoin de lister
builder/admin séparément. À appliquer sur **les deux** buckets (les assets
publics sont eux aussi envoyés via le même flux de PUT présigné).

En local aussi chaque organisation a son propre sous-domaine
(`{alias}.localhost:3003`, cf. `isAllowedOrigin` dans `cors.utils.ts` côté
API, qui autorise déjà tout `*.localhost` en dev) — d'où le wildcard
`http://*.localhost:3003` plutôt qu'un simple `http://localhost:3003` : ce
dernier ne matche que l'accès sans alias et laisse échouer le `PUT`
présigné (en silence, côté navigateur, comme un échec CORS classique) dès
qu'on travaille sur `pyxa.localhost:3003` ou tout autre alias.

**Pourquoi la lecture n'y figure pas, ni l'API** : `AllowedMethods` ne
contient que `PUT`, volontairement. Rien — ni `learn`, ni l'aperçu de
`builder` dans `AssetField`, ni l'API — ne lit jamais un fichier via une
requête JS soumise au CORS. L'affichage passe toujours par une balise
`<img src>` / `<a href>` classique pointant vers le domaine public ou l'URL
signée du Worker cdn ; le navigateur les charge comme des ressources
ordinaires, ce que le CORS ne contrôle pas (le CORS ne s'applique que
lorsqu'un code JS — `fetch`/`XMLHttpRequest` — lit le corps de la réponse en
cross-origin, par exemple pour du travail en canvas). `learn` est couvert
pour la même raison que `builder`/`admin` — même origine `*.kanopa.app` /
`*.staging.kanopa.app`, chemin différent — mais n'aurait de toute façon pas
besoin d'entrée même sur une origine différente, puisqu'il ne fait que des
lectures `<img>`/`<a>` classiques. L'API elle-même ne sert jamais d'octets
de fichier à un navigateur : côté serveur, elle ne parle à R2 directement
(HEAD, GET ciblé pour le sniffing) que lors de la vérification d'un upload
dans `complete()`, un appel serveur-à-serveur sans navigateur impliqué, donc
le CORS navigateur n'y est pas non plus pertinent. Si une future
fonctionnalité a besoin de `fetch()` des octets bruts côté client (recadrage
en canvas, zippage côté client, …), ajoute alors `GET` à `AllowedMethods`
pour ce bucket.

**Trou connu — uploads apprenants (`AssetPurpose.submission`)** : le type de
section "Upload" permet déjà aux apprenants de déposer un fichier pour un
devoir, mais `SUPPORTED_PURPOSES` de `StorageService` exclut volontairement
`submission` — il n'y a pas encore de route côté apprenant, par choix (hors
périmètre de cette phase). Aujourd'hui `learn` n'appelle jamais
`/storage/uploads`, donc son origine n'est pas dans `AllowedOrigins`
ci-dessus — pas un oubli, juste rien à autoriser pour l'instant. Quand cette
route sera livrée : ajouter `App.Learn` à l'`AppGuard` du contrôleur
concerné, et ajouter `http://localhost:3002` (port de dev de learn) à
`AllowedOrigins` sur les deux buckets.

## 3. URL publique du bucket (Public Development URL)

Dashboard → bucket `kanopa-public` → Settings → **Public Development URL**
→ Enable. Cloudflare active un sous-domaine `r2.dev` géré, et le bucket
devient joignable à `https://pub-<id>.r2.dev/<clé>`. Même chose pour
`kanopa-public-staging`. Copier chaque URL générée — c'est la valeur de
`PUBLIC_FILES_BASE_URL` (étape 4).

**Limite à connaître** : cette URL `r2.dev` ne supporte ni le cache, ni le
WAF, ni les règles de bot management, et elle est rate-limitée — pas de
`Cache-Control` agressif possible dessus (contrairement à un Custom Domain).
Acceptable pour le volume actuel ; si la latence ou les 429 deviennent un
problème, c'est le signal pour passer à un Custom Domain (étape 0).

## 4. Jeton d'API R2 (compatible S3)

Dashboard → R2 → Manage API Tokens → Create API Token :

- Permissions : **Object Read & Write**
- Buckets concernés : `kanopa-private` **et** `kanopa-public` uniquement
  (répéter pour la paire staging si tu veux un jeton séparé par
  environnement — recommandé)
- Durée : sans expiration, ou rotation selon ta politique

Copie les trois valeurs affichées **une seule fois** :

| Champ du jeton | Variable d'env. API |
|---|---|
| Access Key ID | `R2_ACCESS_KEY_ID` |
| Secret Access Key | `R2_SECRET_ACCESS_KEY` |
| Account ID (celui de ton compte, pas du jeton) | `R2_ACCOUNT_ID` |

À renseigner aussi, par environnement (`.env` de l'API) :

```
# développement (local)
R2_BUCKET_PUBLIC=kanopa-public-staging
R2_BUCKET_PRIVATE=kanopa-private-staging
PUBLIC_FILES_BASE_URL=https://pub-<id-staging>.r2.dev
FILES_BASE_URL=http://localhost:8787      # Worker lancé en local, voir étape 5
FILES_SIGNING_KEY=<32+ octets aléatoires, ex. `openssl rand -base64 32`>
FILES_URL_TTL_SECONDS=3600

# staging
R2_BUCKET_PUBLIC=kanopa-public-staging
R2_BUCKET_PRIVATE=kanopa-private-staging
PUBLIC_FILES_BASE_URL=https://pub-<id-staging>.r2.dev
FILES_BASE_URL=https://kanopa-cdn-staging.<ton-compte>.workers.dev
FILES_SIGNING_KEY=<même valeur que le secret SIGNING_KEY du Worker staging>
FILES_URL_TTL_SECONDS=3600

# production
R2_BUCKET_PUBLIC=kanopa-public
R2_BUCKET_PRIVATE=kanopa-private
PUBLIC_FILES_BASE_URL=https://pub-<id-production>.r2.dev
FILES_BASE_URL=https://kanopa-cdn-production.<ton-compte>.workers.dev
FILES_SIGNING_KEY=<même valeur que le secret SIGNING_KEY du Worker production>
FILES_URL_TTL_SECONDS=3600
```

(`<id-staging>` / `<id-production>` : l'identifiant généré par Cloudflare à
l'étape 3. `<ton-compte>` : le sous-domaine de ton compte Cloudflare, visible
dans Workers & Pages → Overview, ou dans la sortie de `wrangler deploy`.)

`FILES_SIGNING_KEY` doit être exactement la même valeur que le secret
`SIGNING_KEY` du Worker du **même environnement** (étape 5) — un écart fait
échouer tous les liens privés avec un 403. Staging et production ont donc
deux clés de signature différentes.

## 5. Déployer le Worker

`wrangler.toml` ne définit volontairement aucune `routes` pour les
environnements `staging`/`production` : sans route, Wrangler active par
défaut `workers_dev`, et déploie chaque environnement sur son propre
sous-domaine `workers.dev` gratuit — pas de zone Cloudflare requise.

> **TODO** : pour l'instant le déploiement se fait à la main (`wrangler
> deploy` lancé manuellement, cf. ci-dessous). Pas bloquant, mais à
> automatiser plus tard via une GitHub Action (`cloudflare/wrangler-action`,
> déclenchée sur push, `CLOUDFLARE_API_TOKEN` en secret de repo) — ce
> Worker ne passe pas par Dokploy/Nixpacks comme les autres apps, Cloudflare
> l'exécute directement sur son edge.

Depuis `apps/cdn` :

```sh
# une fois par environnement
yarn wrangler secret put SIGNING_KEY --env staging
yarn wrangler secret put SIGNING_KEY --env production
# coller la même valeur que FILES_SIGNING_KEY côté API, pour cet environnement

yarn wrangler deploy --env staging
yarn wrangler deploy --env production
```

Chaque commande affiche en sortie l'URL `workers.dev` attribuée (du type
`https://kanopa-cdn-staging.<ton-compte>.workers.dev`) — c'est la valeur à
mettre dans `FILES_BASE_URL` pour cet environnement (étape 4).

**Tester en local contre le vrai bucket staging** : par défaut, `wrangler
dev` émule R2 localement (Miniflare, cf. les fichiers `metadata.sqlite`
sous `.wrangler/state/`) — le binding `BUCKET` ne voit alors pas ce qui a
été réellement uploadé sur `kanopa-private-staging`. C'est pour ça que le
script `dev` du `package.json` lance `wrangler dev --remote` par défaut :

```sh
yarn dev
```

Ce mode est nécessaire quand `FILES_BASE_URL=http://localhost:8787`
est défini dans le `.env` de dev de l'API (sinon les liens privés renverront
404 alors que l'upload a bien réussi côté R2).

## 6. Règle de cycle de vie (uploads multipart incomplets)

Pas exploité actuellement par l'API (les uploads passent par un simple
`PUT` présigné, pas de multipart), mais à ajouter quand même par hygiène
contre un futur usage direct du multipart ou des bugs client qui
abandonneraient un envoi en cours : Dashboard → bucket → Settings → Object
Lifecycle Rules → **Delete incomplete multipart uploads** → après **1
jour**. À appliquer sur les deux buckets, les deux environnements.

## 7. Vérifier

```sh
# 1. L'URL publique du bucket résout et sert bien (après avoir envoyé un
#    objet de test)
curl -I https://pub-<id-staging>.r2.dev/some-test-key

# 2. Le preflight CORS pour le PUT présigné réussit depuis une origine autorisée
curl -I -X OPTIONS \
  -H "Origin: https://demo.kanopa.app" \
  -H "Access-Control-Request-Method: PUT" \
  https://<account-id>.r2.cloudflarestorage.com/kanopa-private-staging/test-key

# 3. Le Worker rejette un lien trafiqué/expiré
curl -I "https://kanopa-cdn-staging.<ton-compte>.workers.dev/org1/asset1?exp=1&dl=0&sig=invalid"
# attendu : 403

# 4. De bout en bout depuis l'app : dans le builder, ajouter une section Image
#    et déposer un JPEG — l'onglet réseau doit montrer POST /storage/uploads
#    (200), un PUT vers *.r2.cloudflarestorage.com (200), POST
#    /storage/assets/:id/complete (200), et l'aperçu doit se charger depuis
#    PUBLIC_FILES_BASE_URL ou FILES_BASE_URL selon le purpose de la section.

# 5. Les jobs tournent (logs API, après la première heure/nuit) :
#    "N pending asset(s) expired." / "N orphan asset(s) purged." dans les logs API.
```
