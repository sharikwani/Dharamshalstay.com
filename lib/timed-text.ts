/**
 * Text that changes by itself after a date (India time), for prices and notices that go out of date:
 *   {{until 2026-12-24}}shown up to and including 24 Dec{{then}}shown from 25 Dec{{end}}
 * Several dates in a row, earliest first: {{until A}}..{{until B}}..{{then}}..{{end}}. The {{then}} part may be empty.
 * Guides are resolved in data/blog.ts, events in data/events.ts.
 */
const BLOCK = /\{\{until [\s\S]*?\{\{end\}\}/g;
const STAGE = /\{\{until (\d{4}-\d{2}-\d{2})\}\}([\s\S]*?)(?=\{\{until |\{\{then\}\})/g;

export const indiaToday = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export const hasTimedText = (s: string) => s.includes('{{until ');

export function timedText(s: string, today = indiaToday()): string {
  if (!hasTimedText(s)) return s;
  return s.replace(BLOCK, (block) => {
    for (const [, until, text] of Array.from(block.matchAll(STAGE))) if (today <= until) return text;
    return block.slice(block.indexOf('{{then}}') + '{{then}}'.length, -'{{end}}'.length);
  });
}
