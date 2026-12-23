import { afterEach, describe, expect, it, vi } from 'vitest';
import { indiaToday, timedText } from '@/lib/timed-text';
import { blogPosts, getBlogBySlug, TIMED_POSTS } from '@/data/blog';
import { upcomingEvents } from '@/data/events';

const slug = 'kangra-valley-carnival-2026';
const read = () => { const p = getBlogBySlug(slug)!; return p.content + JSON.stringify(p.faqs); };

describe('timed text', () => {
  afterEach(() => { vi.useRealTimers(); });
  it('switches after the date, in India time', () => {
    const s = 'a {{until 2026-12-24}}b | c{{then}}d{{end}} e';
    expect(timedText(s, '2026-12-24')).toBe('a b | c e');
    expect(timedText(s, '2026-12-25')).toBe('a d e');
    expect(indiaToday(new Date('2026-12-24T18:29:00Z'))).toBe('2026-12-24');
    expect(indiaToday(new Date('2026-12-24T18:31:00Z'))).toBe('2026-12-25');
  });
  it('drops the 24 December carnival prices once that night is over', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
    expect(read()).toContain('tier is sold out');
    vi.setSystemTime(new Date('2026-12-24T19:00:00Z'));
    expect(read()).not.toContain('sold out');
    expect(TIMED_POSTS.has(slug)).toBe(true);
  });
  it('drops the event note on time and the ticket offer after the last concert', () => {
    const on = (d: string) => upcomingEvents(d).find((e) => e.id === slug)!;
    expect(on('2026-12-24').note).toContain('sold out');
    expect(on('2026-12-25').note).not.toContain('sold out');
    expect(on('2026-12-25').ticket).toBeDefined();
    expect(on('2026-12-26').ticket).toBeUndefined();
  });
  it('never leaves a raw marker in a guide', () => {
    for (const p of blogPosts) expect(p.content + p.excerpt + p.meta_description + JSON.stringify(p.faqs || []), p.slug).not.toMatch(/\{\{(until|then|end)/);
  });
});
