import { describe, it, expect, afterEach, vi } from 'vitest';

const API = 'http://payload.test/api';
const load = async (api = API) => {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_PAYLOAD_API_URL', api);
  return await import('@/lib/payloadResources');
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const doc = (id: number) => ({
  id, name: `R${id}`, slug: `r${id}`, type: 'sdk', description: 'd', short_description: 's', image: null,
  documentation_url: null, github_url: null, website_url: null, license: 'MIT', itqan_badge: false,
  status: 'published', version: null, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
});
const asset = (id: number) => ({
  id, category: 'recitation', tags: [], name: `C${id}`, description: 'd', publisher: { id: 1, name: 'P' },
  reciter: null, license: 'CC-BY-ND', is_open_access: true,
});
const payloadBody = (docs: unknown[]) => json({ docs, totalDocs: docs.length, totalPages: 1 });
const cmsBody = (ids: number[]) => json({ count: ids.length, results: ids.map(asset) });

// Payload answers at once; the CMS answers only when the test calls release() (null = unreachable).
function stub(opts: { payload: (() => Response) | null; cms: 'down' | 'held' }) {
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => { release = r; });
  vi.stubGlobal('fetch', vi.fn(async (u: string) => {
    const host = new URL(u).host;
    if (host === 'payload.test') { if (!opts.payload) throw new TypeError('Failed to fetch'); return opts.payload(); }
    if (opts.cms === 'down') throw new TypeError('Failed to fetch');
    await gate;
    return cmsBody([4]);
  }));
  return release;
}
const repo = async () => (await import('@/lib/supabase')).mockRepo;
const ids = async () => (await repo()).getResources().map((r) => r.id).sort();

describe('hydrateResourcesStaged', () => {
  it('hydrateResourcesStaged_CmsStillLoading_FirstResolvesTrueWithPayloadOnly', async () => {
    stub({ payload: () => payloadBody([doc(1), doc(2)]), cms: 'held' });
    const { hydrateResourcesStaged } = await load();
    const { first } = hydrateResourcesStaged();
    expect(await first).toBe(true);
    expect(await ids()).toEqual(['payload_1', 'payload_2']);
  });

  it('hydrateResourcesStaged_CmsAnswersLater_AllMergesBothSources', async () => {
    const release = stub({ payload: () => payloadBody([doc(1)]), cms: 'held' });
    const { hydrateResourcesStaged } = await load();
    const { first, all } = hydrateResourcesStaged();
    await first;
    release();
    expect(await all).toEqual({ ok: true, failed: [] });
    expect(await ids()).toEqual(['cms_4', 'payload_1']);
  });

  it('hydrateResourcesStaged_PayloadDown_FirstFalseAndAllServesCmsOnly', async () => {
    const release = stub({ payload: null, cms: 'held' });
    const { hydrateResourcesStaged } = await load();
    const { first, all } = hydrateResourcesStaged();
    expect(await first).toBe(false);
    expect(await ids()).not.toContain('cms_4'); // nothing live is shown until a source has answered
    release();
    expect(await all).toEqual({ ok: true, failed: ['payload'] });
    expect(await ids()).toEqual(['cms_4']);
  });

  it('hydrateResourcesStaged_CmsDown_AllReportsFailedCmsAndKeepsPayload', async () => {
    stub({ payload: () => payloadBody([doc(1)]), cms: 'down' });
    const { hydrateResourcesStaged } = await load();
    const { first, all } = hydrateResourcesStaged();
    expect(await first).toBe(true);
    expect(await all).toEqual({ ok: true, failed: ['cms'] });
    expect(await ids()).toEqual(['payload_1']);
  });

  it('hydrateResourcesStaged_BothDown_NotOkAndRepoUntouched', async () => {
    stub({ payload: null, cms: 'down' });
    const { hydrateResourcesStaged } = await load();
    const before = await ids();
    const { first, all } = hydrateResourcesStaged();
    expect(await first).toBe(false);
    expect((await all).ok).toBe(false);
    expect(await ids()).toEqual(before);
  });

  it('hydrateResourcesStaged_MockMode_FirstFalseAllOkWithoutFetching', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    const { hydrateResourcesStaged } = await load('');
    const { first, all } = hydrateResourcesStaged();
    expect(await first).toBe(false);
    expect(await all).toEqual({ ok: true, failed: [] });
    expect(f).not.toHaveBeenCalled();
  });
});
