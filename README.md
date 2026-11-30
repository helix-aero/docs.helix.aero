# docs.helix.aero

Documentation utilisateur de HELIX Flight Planner, servie sur https://docs.helix.aero.

- **Moteur** : Astro Starlight, site statique, aux couleurs de la vitrine helix.aero (`src/styles/helix.css`).
- **Pages** : MDX, en anglais à la racine (`introduction.mdx`, `guides/…`) et en français sous `fr/`.
  Les composants `<Steps>`, `<Step title>`, `<Card title href>`, `<CardGroup cols>`, `<Tabs>`, `<Tab title>`,
  `<Note>`, `<Tip>`, `<Warning>`, `<Info>`, `<Frame caption>`, `<AccordionGroup>` et `<Accordion title>` s'utilisent sans import (`src/components/mintlify/`).
- **Images** : dans `images/` à la racine, appelées en `/images/…` ; copiées dans le site au build.
- **Navigation** : `docs.json` (`navigation.languages[].tabs[].groups[]`), une arborescence par langue. Une entrée de `pages` est une page ou un sous-groupe `{ "group", "pages" }` : la CLI et le Portail sont un groupe parent avec leurs sous-groupes, l'assistant IA (MCP) est un groupe à part.
  Une nouvelle page s'ajoute dans son groupe ; le libellé du menu est le `title` de la page.

## Captures d'écran : toujours en anglais, sans l'interface de staging

Les images de `images/` sont **communes aux pages anglaises et françaises** : elles montrent donc toujours l'application **en anglais**. Une capture prise en français est à refaire, jamais à garder.

- **Langue** : l'application en English (écran de premier lancement, ou Settings → Preferences). Les noms de missions, de vols et de zones de démonstration sont en anglais aussi.
- **Masquer l'interface de staging** : appuyer sur la touche **`U`** (hors champ de saisie) cache le bandeau « HELIX — STAGING » et le HUD de debug en bas à gauche. La touche **bascule** : regarder la capture pour vérifier qu'ils sont bien partis.
- **Fenêtre de 1440×900** de zone cliente. Les captures de fenêtre entière font 1440×900 ; les captures de dialogue, de barre ou de panneau sont recadrées au plus juste, à la taille de l'image remplacée.
- **Données** : une session locale sans compte et sans équipe partagée (`HELIX_GPUI_SESSION=1` avec une build qui porte la feature `dev_session`, et un dossier de données dédié `HELIX_APP_DATA_DIR`), pour un tableau de bord qui ne montre que les missions de démonstration. Jamais d'adresse e-mail, de jeton, de code ni d'adresse IP réels dans une image.
- **Remplacer une image** : même nom de fichier, mêmes dimensions. Les deux langues la reprennent.

## Travailler en local

```sh
npm ci
npm run dev        # http://localhost:4321
npm run build      # dist/
```

## Déploiement

Hébergé chez o2switch, déployé depuis helix-infra :

```sh
bash bascule/deployer-docs.sh [sha]   # défaut : origin/main
```

Le serveur construit le site (Node 22 d'o2switch) et bascule le docroot de façon atomique.
