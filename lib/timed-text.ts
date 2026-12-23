/**
 * Text that changes by itself after a date (India time), for prices and notices that go out of date:
 *   {{until 2026-12-24}}shown up to and including 24 Dec{{then}}shown from 25 Dec{{end}}
 * The part after {{then}} may be empty. Guides are resolved in data/blog.ts, events in data/events.ts.
 */
const TIMED = /\{\{until (\d{4}-\d{2}-\d{2})\}\}([\s\S]*?)\{\{then\}\}([\s\S]*?)\{\{end\}\}/g;

export const indiaToday = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export const hasTimedText = (s: string) => s.includes('{{until ');

export function timedText(s: string, today = indiaToday()): string {
  return hasTimedText(s) ? s.replace(TIMED, (_m, until: string, before: string, after: string) => (today <= until ? before : after)) : s;
}
