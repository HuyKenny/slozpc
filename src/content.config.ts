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
  }),
});

export const collections = { poradna };
