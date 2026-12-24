import { describe, expect, it } from 'vitest';
import { PRIVATE_PAGES, showsAds } from '@/lib/private-pages';

describe('where ads show', () => {
  it('shows ads on every kind of public page', () => {
    for (const p of ['/', '/hi', '/hotels', '/hotels/panchvati-cottages', '/hi/hotels/x', '/taxi/delhi', '/treks/triund', '/paragliding', '/events',
      '/blog/kangra-fort-guide', '/new-year-parties', '/faq', '/play', '/travel-partners', '/partnership', '/stories/a-story']) expect(showsAds(p), p).toBe(true);
  });
  it('never shows ads on private, payment, health or game-room pages', () => {
    for (const p of ['/admin', '/admin/bookings/1', '/partner/login', '/auth/login', '/account', '/booking/ABC', '/booking/success', '/tickets/X1', '/claim/x',
      '/rate/tok', '/stories/me/tok', '/play/ABCD', '/play/host', '/tv', '/tv/ABCD', '/medicine-delivery-dharamshala', '/privacy']) expect(showsAds(p), p).toBe(false);
    expect(PRIVATE_PAGES.test('/booking/ABC')).toBe(true);
  });
});
