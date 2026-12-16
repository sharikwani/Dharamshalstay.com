import { todayIST } from '@/lib/bookings/timing';
import { isDate } from './calc';

/**
 * Whole-property sold out (migration v61). properties.sold_out_until is the first date guests can check in
 * again; null or a past date means the property is open.
 */
export function soldOutUntil(p: { sold_out_until?: unknown } | null | undefined, today = todayIST()): string | null {
  const v = p?.sold_out_until;
  return isDate(v) && v > today ? v : null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2 Jan 2027". */
export function fmtDay(d: string): string {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

/** The day before, "1 Jan 2027": the last sold-out night. */
export function lastSoldOutDay(until: string): string {
  const t = new Date(`${until}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() - 1);
  return fmtDay(t.toISOString().slice(0, 10));
}

/** Null when a stay starting on checkIn can be taken, else the message for the guest. */
export function soldOutProblem(p: { sold_out_until?: unknown } | null | undefined, checkIn: string | null | undefined, today = todayIST()): string | null {
  const until = soldOutUntil(p, today);
  if (!until || !checkIn || checkIn >= until) return null;
  return `This property is sold out until ${lastSoldOutDay(until)}. The first open check-in date is ${fmtDay(until)}.`;
}
