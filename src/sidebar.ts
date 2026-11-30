import { getCollection } from 'astro:content';
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { nav, pageId, type NavGroup } from './nav';

type SidebarEntry = StarlightRouteData['sidebar'][number];
type SidebarLink = Extract<SidebarEntry, { type: 'link' }>;

// Menu latéral par langue, lu dans docs.json : chaque langue a sa propre arborescence, ce que le menu unique
// de Starlight ne sait pas faire. Libellé d'une page = son titre. Un sous-groupe est replié tant que la page
// courante n'y est pas ; les groupes de premier niveau restent ouverts.
const titles = new Map((await getCollection('docs')).map((e) => [e.id, e.data.title]));

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const lang = nav.find((l) => l.language === (route.locale ?? 'en')) ?? nav[0];
  const links: SidebarLink[] = [];
  const entry = (page: string | NavGroup, top: boolean): SidebarEntry => {
    if (typeof page === 'string') {
      const id = pageId(page);
      const link: SidebarLink = { type: 'link', label: titles.get(id) ?? id, href: `/${id}/`, isCurrent: id === route.id, badge: undefined, attrs: {} };
      links.push(link);
      return link;
    }
    const entries = page.pages.map((p) => entry(p, false));
    const holdsCurrent = (e: SidebarEntry): boolean => (e.type === 'link' ? e.isCurrent : e.entries.some(holdsCurrent));
    return { type: 'group', label: page.group, collapsed: !top && !entries.some(holdsCurrent), badge: undefined, entries };
  };
  route.sidebar = lang.tabs.flatMap((t) => t.groups).map((g) => entry(g, true));
  const i = links.findIndex((l) => l.isCurrent);
  route.pagination = { prev: i > 0 ? links[i - 1] : undefined, next: i >= 0 ? links[i + 1] : undefined };
});
