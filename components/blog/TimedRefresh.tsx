import { unstable_cache } from 'next/cache';
import { TIMED_POSTS } from '@/data/blog';

/** Guides are static; one with dated text ({{until ...}}) is rebuilt hourly so the change shows without a deploy. */
const hourly = unstable_cache(async () => true, ['timed-guide-refresh'], { revalidate: 3600 });

export default async function TimedRefresh({ slug }: { slug: string }) {
  if (TIMED_POSTS.has(slug)) await hourly();
  return null;
}
