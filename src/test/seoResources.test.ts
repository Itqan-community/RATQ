import { describe, it, expect, afterEach, vi } from 'vitest';

// React's request-scoped `cache` only exists in the server build; identity is enough here (the module memo is under test).
vi.mock('react', async (orig) => ({ ...(await orig<typeof import('react')>()), cache: <T,>(f: T) => f }));

const API = 'http://payload.test/api';
const load = async (api = API) => {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_PAYLOAD_API_URL', api);
  return await import('../../app/seo');
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const doc = (id: number) => ({
  id, name: `R${id}`, slug: `r${id}`, type: 'sdk', description: 'd', short_description: 's', image: null,
  documentation_url: null, github_url: null, website_url: null, license: 'MIT', itqan_badge: false,
  status: 'published', version: null, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
});
// Payload answers; any other host (the Itqan CMS) never settles, like the slow CMS that held the HTML for 6s.
function stub(payload: () => Response) {
  const f = vi.fn((u: string) => (new URL(u).host === 'payload.test' ? Promise.resolve(payload()) : new Promise<Response>(() => {})));
  vi.stubGlobal('fetch', f);
  return f;
}
const ok = (docs: unknown[]) => () => new Response(JSON.stringify({ docs, totalDocs: docs.length, totalPages: 1 }));

describe('getResources (server SEO list)', () => {
  it('getResources_CmsNeverAnswers_ReturnsPayloadResourcesWithoutWaiting', async () => {
    const f = stub(ok([doc(1), doc(2)]));
    const { getResources } = await load();
    const list = await getResources();
    expect(list.map((r) => r.id).sort()).toEqual(['payload_1', 'payload_2']);
    expect(f.mock.calls.every(([u]) => new URL(u as string).host === 'payload.test')).toBe(true);
  });

  it('getResources_SecondCall_ServedFromMemo', async () => {
    const f = stub(ok([doc(1)]));
    const { getResources } = await load();
    await getResources();
    const calls = f.mock.calls.length;
    await getResources();
    expect(f.mock.calls.length).toBe(calls);
  });

  it('getResources_PayloadDown_ReturnsEmptyAndRetriesNextTime', async () => {
    const f = stub(() => new Response('x', { status: 500 }));
    const { getResources } = await load();
    expect(await getResources()).toEqual([]);
    const calls = f.mock.calls.length;
    await getResources();
    expect(f.mock.calls.length).toBeGreaterThan(calls);
  });

  it('getResources_MockMode_ReturnsEmptyWithoutFetching', async () => {
    const f = stub(ok([doc(1)]));
    const { getResources } = await load('');
    expect(await getResources()).toEqual([]);
    expect(f).not.toHaveBeenCalled();
  });
});
