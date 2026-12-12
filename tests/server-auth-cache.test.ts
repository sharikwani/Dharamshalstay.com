import { beforeEach, describe, expect, it, vi } from 'vitest';

const getUser = vi.fn();
const single = vi.fn();
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { getUser },
    from: () => ({ select: () => ({ eq: () => ({ single }) }) }),
  }),
}));

import { getCaller } from '@/lib/server-auth';

const req = (token: string, method = 'GET') => new Request('https://x.test/api', { method, headers: { authorization: `Bearer ${token}` } });

describe('getCaller cache (Supabase Disk IO)', () => {
  beforeEach(() => {
    getUser.mockReset().mockResolvedValue({ data: { user: { id: 'u1' } } });
    single.mockReset().mockResolvedValue({ data: { id: 'u1', role: 'admin' } });
  });

  it('reuses a verified caller for reads with the same token', async () => {
    await getCaller(req('tok-a'));
    await getCaller(req('tok-a'));
    expect(getUser).toHaveBeenCalledTimes(1);
    expect(single).toHaveBeenCalledTimes(1);
  });

  it('always checks writes fresh, so a suspension blocks changes at once', async () => {
    await getCaller(req('tok-b'));
    single.mockResolvedValue({ data: { id: 'u1', role: 'partner', partner_status: 'suspended' } });
    const c = await getCaller(req('tok-b', 'POST'));
    expect(getUser).toHaveBeenCalledTimes(2);
    expect(c?.profile.partner_status).toBe('suspended');
    // and the fresh answer replaces the cached one for later reads
    expect((await getCaller(req('tok-b')))?.profile.partner_status).toBe('suspended');
  });

  it('does not cache a failed sign-in', async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect(await getCaller(req('tok-c'))).toBeNull();
    expect(await getCaller(req('tok-c'))).toBeNull();
    expect(getUser).toHaveBeenCalledTimes(2);
  });
});
