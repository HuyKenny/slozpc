import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { articleTopics } from '@/lib/guide/topics';

describe('Poradna navigation', () => {
  it('assigns every published guide to exactly one section with a unique anchor', () => {
    const ids = articleTopics.map((topic) => topic.id);
    expect(new Set(ids).size).toBe(ids.length);
    const guides = readdirSync('src/content/poradna').filter((name) => name.endsWith('.md'));
    expect(articleTopics.flatMap((topic) => topic.articles.map((slug) => slug + '.md')).sort()).toEqual(guides.sort());
  });
});
