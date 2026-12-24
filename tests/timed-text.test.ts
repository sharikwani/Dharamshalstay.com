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
    const two = '{{until 2026-12-24}}x{{until 2026-12-25}}y{{then}}z{{end}}';
    expect(['2026-12-24', '2026-12-25', '2026-12-26'].map((d) => timedText(two, d)).join('')).toBe('xyz');
    expect(indiaToday(new Date('2026-12-24T18:29:00Z'))).toBe('2026-12-24');
    expect(indiaToday(new Date('2026-12-24T18:31:00Z'))).toBe('2026-12-25');
  });
  it('drops the 24 December carnival prices once that night is over', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
    expect(read()).toContain('tier is sold out');
    vi.setSystemTime(new Date('2026-12-24T19:00:00Z'));
    expect(read()).not.toContain('sold out');
    expect(read()).toContain('Tickets are sold on District');
    vi.setSystemTime(new Date('2026-12-25T19:00:00Z'));
    const after = read() + getBlogBySlug(slug)!.meta_description;
    expect(after).not.toMatch(/on sale on District|tickets are sold|is on sale|before you buy|Tickets from/i);
    expect(after).not.toMatch(/\{\{(until|then|end)/);
    expect(TIMED_POSTS.has(slug)).toBe(true);
  });
  it('drops the event note on time and the ticket offer after the last concert', () => {
    const on = (d: string) => upcomingEvents(d).find((e) => e.id === slug)!;
    expect(on('2026-12-24').note).toContain('sold out');
    expect(on('2026-12-25').note).not.toContain('sold out');
    expect(on('2026-12-25').ticket).toBeDefined();
    expect(on('2026-12-26').ticket).toBeUndefined();
    expect(on('2026-12-25').summary).toContain('on sale');
    expect(on('2026-12-26').summary + on('2026-12-26').note).not.toMatch(/on sale|Rs 1,499|\{\{/);
  });
  it('never leaves a raw marker in a guide', () => {
    for (const p of blogPosts) expect(p.content + p.excerpt + p.meta_description + JSON.stringify(p.faqs || []), p.slug).not.toMatch(/\{\{(until|then|end)/);
  });
});
