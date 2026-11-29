import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Poradna: hand-written Markdown articles (edited through GitHub). Every article states its sources and update date.
const poradna = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/poradna' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(170),
    published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1),
    related: z.array(z.string()).default([]),
    /** live data block rendered after the text (e.g. 'prices' = today's build prices by purpose) */
    live: z.enum(['prices']).optional(),
    /** Featured photo (required, Kenny 15. 11. 2026): scripts/generation/article-photos.py, 16:9, -640 and -1200 webp. */
    image: z.object({
      src: z.string().regex(/^\/images\/poradna\/[a-z0-9-]+-1200\.webp$/),
      alt: z.string().min(5),
      author: z.string(),
      authorUrl: z.url(),
      source: z.enum(['Pexels', 'Pixabay']),
      pageUrl: z.url(),
    }),
  }),
});

// Slovník: one page per searched term ("co je procesor", "co je ram"…), definition in the first sentence.
const slovnik = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/slovnik' }),
  schema: z.object({
    term: z.string(),
    title: z.string().max(70),
    description: z.string().max(170),
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    category: z.string().regex(/^\/komponenty\/[a-z-]+\/$/),
    guide: z.string().regex(/^\/poradna\/[a-z0-9-]+\/$/),
    sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1),
  }),
});

export const collections = { poradna, slovnik };
