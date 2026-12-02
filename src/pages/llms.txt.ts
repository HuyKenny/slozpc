// llms.txt: short machine-readable description of the site for AI assistants (llmstxt.org format). Generated from SITE and real routes.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CATEGORIES } from '@/lib/catalog/categories';
import { SITE } from '@/lib/site';

export const GET: APIRoute = async () => {
  const u = (p: string) => `${SITE.url}${p}`;
  const guides = (await getCollection('poradna')).sort((a, b) => b.data.updated.localeCompare(a.data.updated)).slice(0, 12);
  const body = `# ${SITE.name} (${SITE.domain})

> ${SITE.description} Český konfigurátor PC a srovnávač cen počítačových komponent. Ceny a parametry pocházejí z feedů obchodů, kompatibilitu kontrolují pevná pravidla, ne odhad. Web je nezávislý, vydělává na partnerských odkazech (provize neovlivňuje pořadí nabídek). Slovenská verze: https://pcnamieru.sk

## Hlavní sekce

- [Konfigurátor PC](${u('/konfigurator/')}): průvodce podle účelu a rozpočtu, volný a expertní konfigurátor s kontrolou kompatibility
- [PC sestavy](${u('/sestavy/')}): sestavy podle rozpočtu a účelu s naměřenými FPS
- [Komponenty](${u('/komponenty/')}): srovnání cen v českých obchodech
- [Grafické karty: žebříček](${u('/nejlepsi-graficke-karty/')}): cena za FPS
- [Historie cen](${u('/historie-cen/')}): skutečně zaznamenaný vývoj cen
- [Poradna](${u('/poradna/')}) a [Slovník pojmů](${u('/slovnik/')})
- [Nástroje](${u('/nastroje/')}): kalkulačka zdroje a spotřeby

## Kategorie komponent

${CATEGORIES.map((c) => `- [${c.name}](${u(`/komponenty/${c.slug}/`)})`).join('\n')}

## Metodika a zdroje

- [Kontrola kompatibility](${u('/metodika-kompatibility/')}): pravidla a stavy výsledku
- [Jak porovnáváme ceny](${u('/metodika-cen/')})
- [Metodika FPS](${u('/metodika-fps/')})
- [Zdroje dat](${u('/zdroje-dat/')}) a [aktuálnost cen](${u('/aktualnost-cen/')})
- [Affiliate spolupráce](${u('/affiliate/')})

## Nejnovější články

${guides.map((g) => `- [${g.data.title}](${u(`/poradna/${g.id}/`)})`).join('\n')}

## Kontakt

- ${SITE.email}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
