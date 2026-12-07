# docs.helix.aero

Voir `README.md`. Consignes pour qui modifie ce dépôt, humain ou agent :

- **Captures d'écran : TOUJOURS avec l'application en anglais**, et **toujours sans l'interface de staging** : touche `U` pour masquer le bandeau « HELIX — STAGING » et le HUD de debug (elle bascule : vérifier sur la capture). Les images de `images/` sont partagées par les pages anglaises et françaises. Détail dans la section « Captures d'écran » du `README.md`.
- Pages MDX en anglais à la racine, en français sous `fr/` : toute page ou tout changement de navigation (`docs.json`) se fait dans les deux langues.
- Un site qui ne se construit pas ne se merge pas : `npm run build` (Node 22 ; le Node 20 de WSL ne convient pas, passer par `npx --yes node@22 node_modules/astro/bin/astro.mjs build`).
- Les fichiers se modifient avec les outils d'édition, pas par un script qui réécrit.
- Le skill public `public/skills/helix-planner/SKILL.md` suit le catalogue d'outils de `helix-cli` (pages `cli/`). Après chaque modification, refaire `public/skills/helix-planner.zip`, qui contient le dossier `helix-planner/` : `Compress-Archive -Path public/skills/helix-planner -DestinationPath public/skills/helix-planner.zip -Force`.
