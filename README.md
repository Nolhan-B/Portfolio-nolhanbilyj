# Portfolio de Nolhan Bilyj

Mon portfolio, en français et en anglais : [portfolio-nolhanbilyj.vercel.app](https://portfolio-nolhanbilyj.vercel.app)

Next.js 14, React 18, TypeScript et Tailwind CSS. Animations avec GSAP, formulaire de contact avec Nodemailer, tests avec Vitest.

## Lancer en local

Prérequis : Node.js 22.

```bash
git clone https://github.com/Nolhan-B/Portfolio-nolhanbilyj.git
cd Portfolio-nolhanbilyj
npm install
npm run dev
```

Le site s'ouvre sur <http://localhost:3000>.

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm test` | tests |
| `npm run lint` | ESLint |
| `npm run build` | build de production |

## Variables d'environnement

À mettre dans `.env.local`. Le site fonctionne sans, sauf l'envoi du formulaire.

| Variable | Rôle |
|---|---|
| `AUTH_EMAIL_USER`, `AUTH_EMAIL_PASS` | compte qui envoie les messages du formulaire de contact |
| `GITHUB_TOKEN` | facultatif, relève la limite de requêtes vers GitHub |

## Ajouter un projet

- **Depuis GitHub** : ajouter un fichier `portfolio.json` au dépôt du projet. Le site le lit tout seul, environ une fois par heure. Format : [docs/portfolio-json.md](docs/portfolio-json.md).
- **À la main** (projet privé ou client) : `data/projects.ts` pour le français, `data/projects.en.ts` pour l'anglais. Une traduction manquante fait échouer le build.

Les captures vont dans `public/projects/` et se déclarent dans `data/projects.ts`.

## Organisation

```
app/                   pages (/ et /en) et envoi du formulaire
components/site/       sections du site
data/                  textes et projets, dans les deux langues
lib/github-projects/   lecture des portfolio.json sur GitHub
docs/                  format du portfolio.json
```

La branche `develop` est celle de production : chaque push la met en ligne sur Vercel.
