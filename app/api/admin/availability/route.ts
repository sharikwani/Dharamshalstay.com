// app/api/admin/availability/route.ts
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { refreshPublishedProperties } from '@/lib/property-cache';
import { isDate } from '@/lib/availability/calc';
import { soldOutUntil } from '@/lib/availability/sold-out';
import { todayIST } from '@/lib/bookings/timing';
import { requireCaller, jsonError, serviceClient } from '@/lib/server-auth';
import { loadProperty } from '@/lib/availability/store';
import { gridResponse, putResponse, readJson } from '@/lib/availability/handlers';
import { isUuid } from '@/lib/availability/validate';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store'; // Next 14 caches GET fetches (Supabase reads) in route handlers otherwise

const notFound = () => NextResponse.json({ error: 'Property not found' }, { status: 404 });
const badId = () => NextResponse.json({ error: 'property_id is required' }, { status: 400 });

export async function GET(req: Request) {
  try {
    await requireCaller(req, ['admin']);
    const params = new URL(req.url).searchParams;
    const id = params.get('property_id');
    if (!isUuid(id)) return badId();
    const prop = await loadProperty(id);
    if (!prop) return notFound();
    const res = await gridResponse(prop, params);
    if (params.get('room_key')) return res;
    // The whole-property sold-out date rides along with the room list (missing until migration v61 is run).
    const body = await res.json();
    const { data, error } = await serviceClient().from('properties').select('sold_out_until').eq('id', id).maybeSingle();
    return NextResponse.json({ ...body, sold_out: error ? { ready: false, until: null } : { ready: true, until: soldOutUntil(data) } }, { status: res.status });
  } catch (e) { return jsonError(e); }
}

export async function PUT(req: Request) {
  try {
    const caller = await requireCaller(req, ['admin']);
    const body = await readJson(req);
    if (!body || !isUuid(body.property_id)) return badId();
    const prop = await loadProperty(body.property_id);
    if (!prop) return notFound();
    return await putResponse(prop, body, caller.user.id);
  } catch (e) { return jsonError(e); }
}

/** Mark the whole property sold out until a date (the first open check-in day), or open it again (until: null). */
export async function PATCH(req: Request) {
  try {
    await requireCaller(req, ['admin']);
    const body = await readJson(req);
    if (!body || !isUuid(body.property_id)) return badId();
    const until = body.until ?? null;
    if (until !== null && (!isDate(until) || until <= todayIST())) {
      return NextResponse.json({ error: 'Pick a date after today: the first day guests can check in again' }, { status: 400 });
    }
    const sb = serviceClient();
    const { data, error } = await sb.from('properties').update({ sold_out_until: until, updated_at: new Date().toISOString() })
      .eq('id', body.property_id).select('slug').maybeSingle();
    if (error) {
      const missing = /sold_out_until/.test(error.message || '');
      return NextResponse.json({ error: missing ? 'Run supabase/migration-v61-property-sold-out.sql first' : error.message }, { status: missing ? 409 : 500 });
    }
    if (!data) return notFound();
    refreshPublishedProperties();
    for (const p of ['/hotels/' + data.slug, '/hi/hotels/' + data.slug]) { try { revalidatePath(p); } catch { /* not in a request */ } }
    return NextResponse.json({ ok: true, until });
  } catch (e) { return jsonError(e); }
}
