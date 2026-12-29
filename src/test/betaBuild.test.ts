import { describe, it, expect, afterEach, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { isHiddenRoute, showTrustSignals, trustCopy } from '@/lib/mockRoutes';

const LIVE = true, MOCK = false, BETA = true, PROD = false;

describe('isHiddenRoute', () => {
  it.each(['/licenses', '/resources/roadmap', '/resources/stacks', '/publishers/some-slug', '/publisher/analytics/x', '/admin/users'])(
    'isHiddenRoute_LiveProductionMockPath_True (%s)',
    (p) => expect(isHiddenRoute(p, LIVE, PROD)).toBe(true)
  );

  it.each(['/', '/resources', '/resources/payload-foo', '/moderation', '/publisher/resources', '/categories', '/categoriesx'])(
    'isHiddenRoute_LiveProductionRealPath_False (%s)',
    (p) => expect(isHiddenRoute(p, LIVE, PROD)).toBe(false)
  );

  it.each(['/licenses', '/publishers/some-slug', '/admin'])(
    'isHiddenRoute_BetaBuild_False (%s)',
    (p) => expect(isHiddenRoute(p, LIVE, BETA)).toBe(false)
  );

  it('isHiddenRoute_MockModeBuild_False', () => {
    expect(isHiddenRoute('/licenses', MOCK, PROD)).toBe(false);
  });

  // The Itqan standard backs badges the platform cannot award yet: production hides it, beta and mock keep it.
  it.each(['/standards', '/standards/checklist', '/standards/revocations', '/Standards'])(
    'isHiddenRoute_LiveProductionStandardsPath_True (%s)',
    (p) => expect(isHiddenRoute(p, LIVE, PROD)).toBe(true)
  );

  it.each(['/standards', '/standards/checklist'])('isHiddenRoute_BetaOrMockStandardsPath_False (%s)', (p) => {
    expect(isHiddenRoute(p, LIVE, BETA)).toBe(false);
    expect(isHiddenRoute(p, MOCK, PROD)).toBe(false);
  });

  it('isHiddenRoute_StandardsLookalike_False', () => expect(isHiddenRoute('/standardsx', LIVE, PROD)).toBe(false));
});

describe('trustCopy', () => {
  it('trustCopy_LiveProduction_UsesProdVariant', () => expect(trustCopy('home.hero_sub', LIVE, PROD)).toBe('home.hero_sub_prod'));
  it('trustCopy_BetaOrMock_KeepsKey', () => {
    expect(trustCopy('home.hero_sub', LIVE, BETA)).toBe('home.hero_sub');
    expect(trustCopy('home.hero_sub', MOCK, PROD)).toBe('home.hero_sub');
  });

  // Every key routed through trustCopy needs its _prod twin in both languages, or production shows a raw key.
  it('trustCopy_EveryCallSite_HasProdKeyInBothLocales', () => {
    const src = execFileSync('git', ['grep', '-h', '-o', "trustCopy('[^']*')", '--', 'src'], { encoding: 'utf8' });
    const keys = [...new Set([...src.matchAll(/trustCopy\('([^']+)'\)/g)].map((m) => m[1]))];
    expect(keys.length).toBeGreaterThan(0);
    for (const lang of ['ar', 'en']) {
      const site = JSON.parse(readFileSync(`src/i18n/locales/${lang}/site.json`, 'utf8'));
      for (const k of keys) expect(k.split('.').reduce((o, p) => o?.[p], site), `${lang} ${k}`).toEqual(expect.any(String));
      for (const k of keys) expect(`${k}_prod`.split('.').reduce((o, p) => o?.[p], site), `${lang} ${k}_prod`).toEqual(expect.any(String));
    }
  });
});

describe('showTrustSignals', () => {
  it('showTrustSignals_LiveProduction_False', () => expect(showTrustSignals(LIVE, PROD)).toBe(false));
  it('showTrustSignals_LiveBeta_True', () => expect(showTrustSignals(LIVE, BETA)).toBe(true));
  it('showTrustSignals_MockMode_True', () => expect(showTrustSignals(MOCK, PROD)).toBe(true));
});

describe('beta build flag', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

  const load = async (beta: string | undefined) => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_BETA', beta as string);
    return { routes: await import('@/lib/mockRoutes'), robots: (await import('../../app/robots')).default() };
  };

  it('IS_BETA_FlagIsOne_True', async () => expect((await load('1')).routes.IS_BETA).toBe(true));

  it.each([undefined, '', '0', 'true'])('IS_BETA_FlagIsNotOne_False (%s)', async (v) =>
    expect((await load(v)).routes.IS_BETA).toBe(false));

  it('robots_BetaBuild_DisallowsEverything', async () => {
    const { robots } = await load('1');
    expect(robots.rules).toEqual({ userAgent: '*', disallow: '/' });
    expect(robots.sitemap).toBeUndefined();
  });

  // A page that returns a `robots` key replaces the layout's value (even with undefined), so pages must carry it too.
  const loadMockRobots = async (beta: string | undefined) => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_BETA', beta as string);
    vi.stubEnv('NEXT_PUBLIC_PAYLOAD_API_URL', 'https://api.example.test/api');
    return (await import('@/lib/mockRoutes')).mockRobots;
  };

  it.each(['/about', '/contributors', '/categories'])('mockRobots_BetaBuild_NoindexOnEveryPage (%s)', async (p) =>
    expect((await loadMockRobots('1'))(p)).toEqual({ index: false, follow: false }));

  it('mockRobots_ProductionBuildRealPage_LeavesIndexingAlone', async () =>
    expect((await loadMockRobots(undefined))('/about')).toBeUndefined());

  it('mockRobots_ProductionBuildMockPage_Noindex', async () =>
    expect((await loadMockRobots(undefined))('/licenses')).toEqual({ index: false, follow: false }));

  it('robots_ProductionBuild_AllowsSiteAndListsSitemap', async () => {
    const { robots } = await load(undefined);
    expect(robots.rules).toMatchObject({ userAgent: '*', allow: '/' });
    expect(robots.sitemap).toMatch(/\/sitemap\.xml$/);
  });
});

// next.config.mjs must load under plain Node (see nextConfigRedirects.test.ts).
describe('next.config beta guard', () => {
  const loadConfig = (env: Record<string, string>) =>
    execFileSync(process.execPath, ['--input-type=module', '-e', "await import('./next.config.mjs'); console.log('ok')"], {
      cwd: process.cwd(), encoding: 'utf8', stdio: 'pipe', env: { PATH: process.env.PATH ?? '', NODE_ENV: 'test', ...env },
    });

  it('nextConfig_BetaFlagOnMainBranch_RefusesBuild', () => {
    expect(() => loadConfig({ NEXT_PUBLIC_BETA: '1', CF_PAGES_BRANCH: 'main' })).toThrow(/NEXT_PUBLIC_BETA/);
  });

  it('nextConfig_BetaFlagOnBetaBranch_Loads', () => {
    expect(loadConfig({ NEXT_PUBLIC_BETA: '1', CF_PAGES_BRANCH: 'beta' })).toContain('ok');
  });

  it('nextConfig_NoBetaFlagOnMainBranch_Loads', () => {
    expect(loadConfig({ CF_PAGES_BRANCH: 'main' })).toContain('ok');
  });
});
