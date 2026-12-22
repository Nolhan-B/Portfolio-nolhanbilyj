# Afficher un projet GitHub sur le portfolio

Ajoute un fichier `portfolio.json` à la racine d'un dépôt **public**, sur sa branche par défaut. Le site relit GitHub environ une fois par heure, sans redéploiement.

```json
{
  "section": "42",
  "title": "Fly-in",
  "featured": false,
  "period": "2026-04",
  "stack": ["Python", "Pygame"],
  "tags": ["systemes"],
  "fr": {
    "context": "42",
    "tagline": "Une phrase d'accroche.",
    "description": "Deux ou trois phrases.",
    "highlights": ["Un point fort", "Un autre"]
  },
  "en": {
    "context": "42",
    "tagline": "One catchy sentence.",
    "description": "Two or three sentences.",
    "highlights": ["A key point", "Another one"]
  }
}
```

| Champ | Valeur |
|---|---|
| `section` | `42` (projets 42) ou `realisations` |
| `period` | `2026-07`, `2026-05/2026-07`, ou `2026-09/` si le projet est en cours |
| `tags` | parmi `web`, `backend`, `ia`, `systemes`, `mobile`, `devops` |
| `stack` | au moins une technologie |
| `title` | facultatif, le nom du dépôt par défaut |
| `featured` | facultatif, `true` pour une grande carte |
| `site` | facultatif, adresse `https` |
| `context` | facultatif, dans `fr` et `en` |

## Règles

- Un dépôt sans fichier, privé, archivé ou forké n'apparaît pas.
- Un fichier invalide est ignoré, et la raison est écrite dans les journaux du site.
- Si le projet est déjà dans `data/projects.ts`, les textes du dépôt remplacent ceux du site ; les captures sont gardées tant que la section ne change pas.
- Les captures s'ajoutent dans `data/projects.ts`, pas depuis GitHub.
- Si GitHub est en panne, le site garde la dernière version affichée.
- `GITHUB_TOKEN` est facultatif : il relève la limite de requêtes de l'API.
