import { describe, it, expect } from 'vitest';
import { soldOutUntil, soldOutProblem, fmtDay, lastSoldOutDay } from '@/lib/availability/sold-out';

const today = '2026-12-16';

describe('whole-property sold out', () => {
  it('is open when unset, invalid or in the past', () => {
    expect(soldOutUntil(null, today)).toBeNull();
    expect(soldOutUntil({ sold_out_until: null }, today)).toBeNull();
    expect(soldOutUntil({ sold_out_until: 'soon' }, today)).toBeNull();
    expect(soldOutUntil({ sold_out_until: '2026-12-16' }, today)).toBeNull();
    expect(soldOutUntil({ sold_out_until: '2027-01-02' }, today)).toBe('2027-01-02');
  });
  it('refuses check-ins before the open date only', () => {
    const p = { sold_out_until: '2027-01-02' };
    expect(soldOutProblem(p, '2026-12-26', today)).toBe('This property is sold out until 1 Jan 2027. The first open check-in date is 2 Jan 2027.');
    expect(soldOutProblem(p, '2027-01-01', today)).not.toBeNull();
    expect(soldOutProblem(p, '2027-01-02', today)).toBeNull();
    expect(soldOutProblem(p, undefined, today)).toBeNull();
    expect(soldOutProblem({}, '2026-12-26', today)).toBeNull();
  });
  it('formats dates', () => {
    expect(fmtDay('2027-01-02')).toBe('2 Jan 2027');
    expect(lastSoldOutDay('2027-03-01')).toBe('28 Feb 2027');
  });
});
