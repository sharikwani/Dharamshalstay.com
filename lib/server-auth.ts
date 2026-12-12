import { NextResponse } from 'next/server';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export type Caller = { user: User; profile: Record<string, any> };

export function serviceClient(): SupabaseClient {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function bearerFrom(req: Request): string | null {
  const h = req.headers.get('authorization') || '';
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : null;
}

/**
 * Callers seen in the last minute, by access token. Each admin/portal API call used to cost a GoTrue
 * user lookup plus a profiles read (~12k each a week in Query Performance, Supabase Disk IO warnings).
 * Only reads (GET/HEAD, e.g. the WhatsApp inbox and dashboards refreshing) use the cache: every write
 * checks the user and profile fresh, so a suspension, role change or sign-out blocks changes at once and
 * can only leave a read screen stale for CALLER_TTL_MS. Only successful lookups are kept.
 */
const CALLER_TTL_MS = 60_000;
const CALLER_MAX = 300;
const callerCache = new Map<string, { caller: Caller; exp: number }>();

/** The signed-in user behind this request and their profile row, or null. */
export async function getCaller(req: Request): Promise<Caller | null> {
  const token = bearerFrom(req);
  if (!token) return null;
  const now = Date.now();
  const readOnly = req.method === 'GET' || req.method === 'HEAD';
  const hit = callerCache.get(token);
  if (readOnly && hit && hit.exp > now) return hit.caller;
  if (hit) callerCache.delete(token);
  const sb = serviceClient();
  const { data: { user } } = await sb.auth.getUser(token);
  if (!user) return null;
  const { data: profile } = await sb.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) return null;
  const caller = { user, profile };
  if (callerCache.size >= CALLER_MAX) {
    callerCache.forEach((v, k) => { if (v.exp <= now) callerCache.delete(k); });
    if (callerCache.size >= CALLER_MAX) callerCache.delete(callerCache.keys().next().value as string);
  }
  callerCache.set(token, { caller, exp: now + CALLER_TTL_MS });
  return caller;
}

export async function requireCaller(req: Request, roles?: string[]): Promise<Caller> {
  const caller = await getCaller(req);
  if (!caller) throw new HttpError(401, 'Please log in again');
  if (roles && !roles.includes(caller.profile.role)) throw new HttpError(403, 'You do not have access to this');
  return caller;
}

export function jsonError(e: unknown): NextResponse {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error(e);
  return NextResponse.json({ error: 'Server error' }, { status: 500 });
}

/** Client IP for audit records. Prefers headers set by the Vercel edge; the first X-Forwarded-For entry is client-controlled, so use the last. */
export function clientIp(req: Request): string {
  const h = req.headers;
  const vercel = h.get('x-vercel-forwarded-for')?.split(',')[0].trim();
  if (vercel) return vercel;
  const real = h.get('x-real-ip')?.trim();
  if (real) return real;
  const parts = (h.get('x-forwarded-for') || '').split(',').map((p) => p.trim()).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : 'unknown';
}
