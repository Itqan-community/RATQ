import { describe, it, expect } from 'vitest';
import { toDesignResource, type PayloadResourceDoc } from '@/lib/payloadResources';
import { hasLicenseBadge, isOpenAccess, licenseLabel } from '@/lib/resourceMapping';

const doc: PayloadResourceDoc = {
  id: 7,
  name: 'Quran Hafs SDK',
  slug: 'quran-hafs-sdk',
  type: 'sdk',
  description: 'Long description',
  short_description: 'Short',
  image: null,
  documentation_url: 'https://docs.example.test',
  github_url: 'https://github.com/example/repo',
  website_url: null,
  license: 'CC-BY-NC-ND-4.0',
  itqan_badge: true,
  status: 'published',
  version: '1.2.0',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-02-01T00:00:00.000Z',
};

describe('toDesignResource', () => {
  it('maps core fields and namespaces the slug like live (payload-<slug>)', () => {
    const r = toDesignResource(doc);
    expect(r.slug).toBe('payload-quran-hafs-sdk');
    expect(r.id).toBe('payload_7');
    expect(r.title_ar).toBe('Quran Hafs SDK');
    expect(r.summary_ar).toBe('Short');
    expect(r.description_ar).toBe('Long description');
    expect(r.resource_type).toBe('sdk');
    expect(r.repo_url).toBe('https://github.com/example/repo');
    expect(r.docs_url).toBe('https://docs.example.test');
    expect(r.latest_version).toBe('1.2.0');
    expect(r.status).toBe('published');
  });

  it('matches a known CC license by id, ignoring the version suffix', () => {
    expect(toDesignResource(doc).license?.id).toBe('cc-by-nc-nd');
  });

  it('synthesizes a license (no false CC claim) for unknown licenses such as MIT', () => {
    const r = toDesignResource({ ...doc, license: 'MIT' });
    expect(r.license?.id).not.toMatch(/^cc/);
    expect(r.license?.name_en).toBe('MIT');
    expect(r.license_spdx).toBe('MIT');
  });

  it.each([null, '', '  '])('toDesignResource_EmptyLicense_%j_MapsToUnspecifiedWithoutThrowing', (license) => {
    const r = toDesignResource({ ...doc, license });
    expect(r.license?.name_en).toBe('Unspecified');
    expect(r.license?.id).toMatch(/^spdx-/);
    expect(r.license_spdx).toBeUndefined();
    expect(hasLicenseBadge(r)).toBe(false);
  });

  describe('isOpenAccess', () => {
    it('isOpenAccess_AllRightsReservedSheetRow_IsFalse', () => {
      const r = toDesignResource({ ...doc, license: 'غير مذكور (جميع الحقوق محفوظة)', sheet_id: 's1', license_en: 'Not explicitly stated (all rights reserved by default)' });
      expect(isOpenAccess(r)).toBe(false);
    });

    it('isOpenAccess_OtherLicensesAndPlainRows_IsTrue', () => {
      expect(isOpenAccess(toDesignResource(doc))).toBe(true);
      expect(isOpenAccess(toDesignResource({ ...doc, sheet_id: 's2', license: 'Free to use', license_en: 'Free to use' }))).toBe(true);
    });
  });

  describe('license ids versus free text', () => {
    const arabic = 'الترخيص مفتوح للاستخدام غير التجاري مع ذكر المصدر، ويرجى مراجعة الشروط الكاملة على موقع الجهة المالكة.';
    const english = 'Free for non-commercial use with attribution; see the owner site for the full terms.';

    it.each(['MIT', 'CC-BY-4.0', 'Apache-2.0'])('toDesignResource_License_%s_KeepsIdAndBadge', (license) => {
      const r = toDesignResource({ ...doc, license });
      expect(r.license_spdx).toBe(license);
      expect(r.license_custom_text).toBeUndefined();
      expect(hasLicenseBadge(r)).toBe(true);
    });

    it.each([arabic, english])('toDesignResource_FreeTextLicense_IsPlainTextNotAPill', (license) => {
      const r = toDesignResource({ ...doc, license, sheet_id: 's1', license_en: english });
      expect(r.license_spdx).toBeUndefined();
      expect(r.license_custom_text).toBe(license);
      expect(hasLicenseBadge(r)).toBe(false);
      expect(licenseLabel(r, false)).toBe(license);
      expect(licenseLabel(r, true)).toBe(english);
    });

    it('licenseLabel_ArabicOnlyInEnglishLocale_FallsBackToArabic', () => {
      const r = toDesignResource({ ...doc, license: arabic, sheet_id: 's1' });
      expect(licenseLabel(r, true)).toBe(arabic);
    });

    it('licenseLabel_SheetRowWithoutLicense_IsUndefinedSoTheViewShowsNotStated', () => {
      expect(licenseLabel(toDesignResource({ ...doc, license: null, sheet_id: 's1' }), true)).toBeUndefined();
    });

    it('licenseLabel_NonSheetIdLicense_Unchanged', () => {
      expect(licenseLabel(toDesignResource({ ...doc, license: 'MIT' }), true)).toBe('MIT');
    });
  });

  it('toDesignResource_TaxonomyNames_BecomeTaxonomyIds', () => {
    const r = toDesignResource({ ...doc, taxonomy_type: 'Library', taxonomy_category: 'Tools & Settings', taxonomy_subcategory: 'Developer Tools' });
    expect(r.taxonomy).toEqual({ type: 'library', category: 'tools-settings', subcategory: 'developer-tools' });
  });

  it('toDesignResource_NoTaxonomyYet_IsUnclassifiedNotGuessedFromType', () => {
    expect(toDesignResource({ ...doc, type: 'tafsir' }).taxonomy).toBeUndefined();
    expect(toDesignResource({ ...doc, taxonomy_type: null, taxonomy_category: null, taxonomy_subcategory: null }).taxonomy).toBeUndefined();
  });

  it('attributes to the real Payload publisher instead of one generic community publisher', () => {
    const r = toDesignResource({ ...doc, publisher: { id: 44, name: 'abdullah' } });
    expect(r.publisher_id).toBe('payload_pub_44');
    expect(r.publisher?.name_en).toBe('abdullah');
  });

  it('falls back to the RATQ community publisher when the doc carries none', () => {
    expect(toDesignResource(doc).publisher_id).toBe('pub_ratq');
  });

  it('carries content language, audio fields and source tags', () => {
    const r = toDesignResource({
      ...doc, content_language: 'en', audio_url: 'https://a.test/x.mp3', audio_thumbnail: 'javascript:1',
      reciter_name: 'R', audio_quality: '128kbps',
    });
    expect(r.content_language).toBe('en');
    expect(r.languages).toEqual(['en']);
    expect(r.audio_url).toBe('https://a.test/x.mp3');
    expect(r.audio_thumbnail).toBeUndefined(); // non-http(s) dropped
    expect([r.reciter_name, r.audio_quality, r.source]).toEqual(['R', '128kbps', 'payload']);
  });

  it('maps GitHub stats/commits/topics, treating an all-null stats group as absent', () => {
    expect(toDesignResource({ ...doc, github_stats: { stars: null, forks: null, open_issues: null, last_commit: null } }).github_stats).toBeUndefined();
    const r = toDesignResource({
      ...doc,
      github_stats: { stars: 5, forks: 1, open_issues: 0, last_commit: '2026-01-01T00:00:00Z' },
      github_stats_fetched_at: '2026-01-02T00:00:00Z',
      github_commits: [{ sha: 'a', message: 'm', author: 'x', date: '2026-01-01', url: 'https://github.com/x' }],
      github_topics: ['quran', 5 as unknown as string],
    });
    expect(r.github_stats).toEqual({ stars: 5, forks: 1, open_issues: 0, last_commit: '2026-01-01T00:00:00Z', fetched_at: '2026-01-02T00:00:00Z' });
    expect(r.github_commits).toHaveLength(1);
    expect(r.github_topics).toEqual(['quran']);
  });

  it('maps the populated cover image (http(s) only) and ignores an unpopulated relation id', () => {
    expect(toDesignResource({ ...doc, image: { url: 'https://cdn.test/c.png' } }).image_url).toBe('https://cdn.test/c.png');
    expect(toDesignResource({ ...doc, image: { url: 'javascript:1' } }).image_url).toBeUndefined();
    expect(toDesignResource({ ...doc, image: 12 }).image_url).toBeUndefined();
  });

  it('maps itqan_badge to a level and tolerates missing optional fields', () => {
    expect(toDesignResource(doc).itqan_level).toBe('verified');
    const r = toDesignResource({ ...doc, itqan_badge: false, github_url: null, documentation_url: null, version: null });
    expect(r.itqan_level).toBe('none');
    expect(r.repo_url).toBeUndefined();
    expect(r.latest_version).toBeUndefined();
  });

  it('toDesignResource_SheetFields_MapsBilingualApiAndLists', () => {
    const r = toDesignResource({
      ...doc, sheet_id: 'S1', name_en: ' English name ', short_description_en: 'Short en', description_en: 'Long en',
      content_domain: 'تفسير', content_domain_en: 'Tafsir', riwayah: 'حفص', riwayah_en: '', riwayah_images_only: ' حفص ', riwayah_images_only_en: 'Hafs',
      languages: ['Arabic', 5, ' '], tags: ['a', 'b'], has_api: 'yes',
      base_url: 'https://api.test', api_key_url: 'javascript:1', authentication: 'Key', rate_limits_en: '10/s',
      data_formats: ['JSON'], download_url: 'https://d.test', repository: 'ftp://x', license_en: 'CC BY',
      attribution: 'attr', scholarly_review_en: 'reviewed', source_status: 'Active', verified_on: '2026-01-01',
    });
    expect([r.sheet_id, r.title_en, r.summary_en, r.description_en]).toEqual(['S1', 'English name', 'Short en', 'Long en']);
    expect(r.content_domain).toEqual({ ar: 'تفسير', en: 'Tafsir' });
    expect(r.riwayah).toEqual({ ar: 'حفص', en: undefined });
    expect(r.riwayah_images_only).toEqual({ ar: 'حفص', en: 'Hafs' });
    expect(r.source_languages).toEqual(['Arabic']);
    expect(r.tags).toEqual(['a', 'b']);
    expect(r.has_api).toBe('yes');
    expect(r.api).toEqual({
      base_url: 'https://api.test', api_key_url: undefined, playground_url: undefined, sample_request: undefined,
      authentication: { ar: 'Key', en: undefined }, rate_limits: { ar: undefined, en: '10/s' }, data_formats: ['JSON'],
    });
    expect([r.download_url, r.repository_url]).toEqual(['https://d.test', undefined]); // non-http(s) dropped
    expect([r.license_en, r.source_status, r.verified_on]).toEqual(['CC BY', 'Active', '2026-01-01']);
    expect(r.attribution).toEqual({ ar: 'attr', en: undefined });
    expect(r.scholarly_review).toEqual({ ar: undefined, en: 'reviewed' });
  });

  it('toDesignResource_NoSheetFieldsOrJunkValues_LeavesThemUndefined', () => {
    const r = toDesignResource({ ...doc, has_api: 'bogus' as never, languages: 'Arabic', tags: null, base_url: null });
    expect([r.sheet_id, r.has_api, r.api, r.source_languages, r.content_domain, r.title_en]).toEqual([undefined, undefined, undefined, undefined, undefined, undefined]);
    expect(r.tags).toEqual([]);
  });
});
