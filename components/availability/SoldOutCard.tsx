'use client';
import { useState } from 'react';
import { Ban, Loader2 } from 'lucide-react';
import { authFetch } from '@/lib/supabase';

export type SoldOutState = { ready: boolean; until: string | null };

/** Admin: mark the whole property sold out until a date (bookings and enquiries with an earlier check-in are refused). */
export default function SoldOutCard({ propertyId, initial }: { propertyId: string; initial: SoldOutState }) {
  const [until, setUntil] = useState<string | null>(initial.until);
  const [date, setDate] = useState(initial.until || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(value: string | null) {
    setBusy(true); setMsg(null);
    try {
      const res = await authFetch('/api/admin/availability', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: propertyId, until: value }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) setMsg({ ok: false, text: d.error || 'Could not save' });
      else { setUntil(d.until); setMsg({ ok: true, text: d.until ? 'Saved: the property shows as sold out.' : 'Open for bookings again.' }); }
    } catch { setMsg({ ok: false, text: 'Could not save' }); }
    setBusy(false);
  }

  return (
    <div className={`border rounded-xl p-4 sm:p-6 mb-6 ${until ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
      <h2 className="font-semibold text-slate-900 flex items-center gap-2"><Ban className="h-4 w-4 text-red-600" /> Whole property sold out</h2>
      <p className="text-sm text-slate-600 mt-1 mb-3">
        {until
          ? <>Sold out now. Guests can check in again from <strong>{until}</strong>. Bookings, enquiries and WhatsApp quotes with an earlier check-in are refused, and the hotel page shows a notice.</>
          : 'Works for every listing, with or without room types. Bookings and enquiries with a check-in before the date are refused, and the hotel page shows a notice.'}
      </p>
      {!initial.ready ? (
        <p className="text-sm text-amber-700">Run <code>supabase/migration-v61-property-sold-out.sql</code> in the Supabase SQL editor to switch this on.</p>
      ) : (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm text-slate-700">
            <span className="block mb-1">Open again from (first check-in date)</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </label>
          <button type="button" disabled={busy || !date} onClick={() => save(date)} className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : until ? 'Update date' : 'Mark sold out'}
          </button>
          {until && (
            <button type="button" disabled={busy} onClick={() => { setDate(''); save(null); }} className="border border-slate-300 hover:bg-slate-50 text-sm font-semibold px-4 py-2 rounded-lg">
              Open for bookings now
            </button>
          )}
        </div>
      )}
      {msg && <p className={`text-sm mt-2 ${msg.ok ? 'text-green-700' : 'text-red-700'}`}>{msg.text}</p>}
    </div>
  );
}
