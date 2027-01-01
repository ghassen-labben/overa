# OVERA — Parfums Tunisie

Boutique e-commerce SEO-optimisée pour extraits de parfum inspirés (dupes de luxe) dédiée au marché tunisien, construite avec **Next.js (App Router + TypeScript)**, **Vanilla CSS** et **SQLite intégré** (`node:sqlite`, sans compilation native).

## Fonctionnalités clés

- **Bilingue Français (par défaut) / Anglais** — sélecteur `FR / EN` persisté via le cookie `overa_lang`.
- **Formats 50 ml & 100 ml** — prix en **DT / TND** et stock gérés indépendamment par format.
- **Panier & favoris persistés par cookies** (`overa_cart`, `overa_wishlist`) — aucun compte client requis.
- **Quiz Olfactif (`/quiz`)** — diagnostic en 4 étapes recommandé à partir du stock réel.
- **Commande invité — Paiement à la livraison (`/commande`)** — couvre les 24 gouvernorats tunisiens, déduit automatiquement le stock et génère une référence `OV-2027-XXXX`.
- **Boutique Tunis** — lien présent dans la navigation avec info-bulle *Bientôt disponible*.
- **Optimisation SEO** — SSR dynamique, métadonnées localisées, JSON-LD (`Organization`, `WebSite`, `Product` avec offres `50 ml`/`100 ml` en `TND`, `BreadcrumbList`), `sitemap.xml` et `robots.txt`.
- **Espace gestion (`/admin`)** — protégé par cookie `HttpOnly` signé (`overa_admin_session`) pour modifier prix et stocks inline, ajouter/supprimer des références et gérer les commandes COD (l'annulation restitue automatiquement le stock).

## Prérequis

- Node.js 22.5+ (utilise le module intégré `node:sqlite`, aucune dépendance native ni Build Tools requis sur Windows/macOS/Linux)
- npm 10+

## Démarrage en local

```bash
git clone https://github.com/ghassen-labben/overa.git
cd overa
npm install
cp .env.example .env.local   # Sous Windows CMD : copy .env.example .env.local
npm run dev
```

La base SQLite (`data/overa.db`, ignorée par Git) est créée et pré-remplie automatiquement au premier lancement avec 12 références et 1 commande d'exemple.

Ouvrez ensuite :
- Boutique : `http://localhost:3000`
- Catalogue : `http://localhost:3000/parfums`
- Quiz olfactif : `http://localhost:3000/quiz`
- Administration : `http://localhost:3000/admin`
