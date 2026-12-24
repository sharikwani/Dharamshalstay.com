import { describe, expect, it } from 'vitest';
import { getAllBlogSlugs } from '@/data/blog';
import published from './published-guides.json';

// Traffic guard (owner, 24 Dec 2026): a live guide must never vanish or change its address, which loses its Google
// ranking. To retire one, add a permanent redirect in next.config.js first, then remove it from this list.
describe('published guides', () => {
  it('are all still at the same address', () => {
    const now = new Set(getAllBlogSlugs());
    expect((published as string[]).filter((s) => !now.has(s))).toEqual([]);
    expect(published.length).toBeGreaterThan(130);
  });
});
