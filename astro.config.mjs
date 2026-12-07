// docs.helix.aero : Astro Starlight, servi en statique chez o2switch (helix-infra, deploy-docs.yml).
// Les pages MDX restent à la racine du dépôt (anglais) et sous fr/ ; la navigation se lit dans docs.json (src/sidebar.ts).
import { appendFileSync, cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import AutoImport from 'astro-auto-import';
import { home } from './src/nav.ts';

// Composants de l'ancienne syntaxe Mintlify, utilisables dans les MDX sans import.
const mintlify = ['Card', 'CardGroup', 'Steps', 'Step', 'Tabs', 'Tab', 'Note', 'Tip', 'Warning', 'Info', 'Frame', 'Accordion', 'AccordionGroup'];

// Claude Desktop et claude.ai n'acceptent un skill qu'en zip contenant son dossier : il est refait à chaque build depuis SKILL.md.
const CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = (buf) => (buf.reduce((c, b) => CRC[(c ^ b) & 0xff] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;

function zipUnFichier(nom, contenu) {
  const name = Buffer.from(nom);
  const data = deflateRawSync(contenu);
  const champs = (sig, taille) => {
    const b = Buffer.alloc(taille);
    b.writeUInt32LE(sig, 0);
    return b;
  };
  const commun = (b, o) => {
    b.writeUInt16LE(20, o); b.writeUInt16LE(0x0800, o + 2); b.writeUInt16LE(8, o + 4);
    b.writeUInt16LE(0, o + 6); b.writeUInt16LE(0x21, o + 8); b.writeUInt32LE(crc32(contenu), o + 10);
    b.writeUInt32LE(data.length, o + 14); b.writeUInt32LE(contenu.length, o + 18); b.writeUInt16LE(name.length, o + 22);
  };
  const local = champs(0x04034b50, 30);
  commun(local, 4);
  const central = champs(0x02014b50, 46);
  central.writeUInt16LE(20, 4);
  commun(central, 6);
  const fin = champs(0x06054b50, 22);
  fin.writeUInt16LE(1, 8); fin.writeUInt16LE(1, 10);
  fin.writeUInt32LE(46 + name.length, 12); fin.writeUInt32LE(30 + name.length + data.length, 16);
  return Buffer.concat([local, name, data, central, name, fin]);
}

// Après le build : captures de images/ (appelées en /images/… comme chez Mintlify) copiées dans le site, et redirections 301
// d'Apache vers la première page de chaque langue dans docs.json, anciennes adresses Mintlify (introduction, quickstart, guides/…) comprises.
const apres = {
  name: 'images-et-redirections',
  hooks: {
    'astro:build:done': ({ dir }) => {
      if (existsSync('images')) cpSync('images', new URL('images/', dir), { recursive: true });
      const skill = readFileSync('public/skills/helix-planner/SKILL.md');
      writeFileSync(new URL('skills/helix-planner.zip', dir), zipUnFichier('helix-planner/SKILL.md', skill));
      appendFileSync(new URL('.htaccess', dir), [
        `RedirectMatch 301 ^/(introduction|quickstart|guides(/.*)?)?/?$ /${home('en')}/`,
        `RedirectMatch 301 ^/fr/(introduction|quickstart|guides(/.*)?)?/?$ /${home('fr')}/`,
        'AddType "text/markdown; charset=utf-8" .md',
        '',
      ].join('\n'));
    },
  },
};

export default defineConfig({
  site: 'https://docs.helix.aero',
  redirects: { '/': `/${home('en')}/`, '/fr/': `/${home('fr')}/` },
  integrations: [
    starlight({
      title: 'HELIX Flight Planner',
      logo: { src: './src/assets/aero-degrade.svg', alt: 'Helix Aero', replacesTitle: true },
      favicon: '/favicon.svg',
      head: [
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/Rubik-VariableFont_wght.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/Manrope-VariableFont_wght.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
      ],
      defaultLocale: 'root',
      locales: { root: { label: 'English', lang: 'en' }, fr: { label: 'Français', lang: 'fr' } },
      customCss: ['./src/styles/helix.css'],
      routeMiddleware: './src/sidebar.ts',
      components: {
        Header: './src/components/Header.astro',
        MobileMenuFooter: './src/components/MobileMenuFooter.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/Empty.astro',
      },
    }),
    // après Starlight : c'est lui qui ajoute l'intégration MDX, que l'auto-import doit trouver
    AutoImport({ imports: mintlify.map((c) => `./src/components/mintlify/${c}.astro`) }),
    apres,
  ],
});
