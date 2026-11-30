import { readFileSync } from 'node:fs';

// Navigation de docs.json (format Mintlify) : une arborescence par langue, groupes de pages.
// Une entrée de `pages` est une page, ou un sous-groupe `{ group, pages }` (groupes imbriqués).
export type NavGroup = { group: string; pages: (string | NavGroup)[] };
export const nav = JSON.parse(readFileSync('docs.json', 'utf8')).navigation.languages as {
  language: string;
  tabs: { groups: NavGroup[] }[];
}[];

// « dossier/index » dans docs.json = page dossier/index.mdx, dont l'id Astro est « dossier ».
export const pageId = (page: string) => page.replace(/\/?index$/, '');

// Première page d'un groupe, sous-groupes compris.
const firstPage = (g: NavGroup): string => {
  const first = g.pages[0];
  return typeof first === 'string' ? first : firstPage(first);
};

// Accueil d'une langue : sa première page dans docs.json.
export const home = (language: string) => pageId(firstPage((nav.find((l) => l.language === language) ?? nav[0]).tabs[0].groups[0]));
