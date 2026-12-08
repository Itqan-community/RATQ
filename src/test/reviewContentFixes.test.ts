import { describe, it, expect } from 'vitest';
import { cmsDescription } from '@/lib/cmsResources';
import { apiAccess, hasPublicLink } from '@/lib/resourceDetail';
import { publisherName } from '@/lib/localizeResource';
import { publisherOptions } from '@/lib/catalogQuery';
import type { Resource } from '@/types';

describe('review content fixes', () => {
  it('cmsDescription_BlankLongDescription_FallsBackToShort', () => {
    expect(cmsDescription(' ', 'Tafsir of al-Tabari', true)).toBe('Tafsir of al-Tabari');
  });
  it('cmsDescription_ArabicLongOnEnglishSite_PrefersEnglishShort', () => {
    expect(cmsDescription('تحتوي هذه القاعدة', 'English short', true)).toBe('English short');
    expect(cmsDescription('تحتوي هذه القاعدة', 'وصف قصير', true)).toBe('تحتوي هذه القاعدة');
    expect(cmsDescription('وصف طويل', 'وصف قصير', false)).toBe('وصف طويل');
  });
  it('publisherName_FollowsLocale', () => {
    const p = { name_ar: 'موقع دار الإسلام', name_en: 'IslamHouse' };
    expect(publisherName(p, true)).toBe('IslamHouse');
    expect(publisherName(p, false)).toBe('موقع دار الإسلام');
    expect(publisherName(undefined, true)).toBeUndefined();
  });
  it('publisherOptions_EnglishSite_UsesEnglishNames', () => {
    const r = { publisher_id: 'p', publisher: { id: 'p', slug: 's', name_ar: 'دار', name_en: 'House' } } as unknown as Resource;
    expect(publisherOptions([r], true)[0].name).toBe('House');
  });
  it('apiAccess_OnlyDataFormats_ReturnsNull', () => {
    const r = { api: { data_formats: ['Web page'] } } as unknown as Resource;
    expect(apiAccess(r, true)).toBeNull();
  });
  it('hasPublicLink_DocumentationOnly_ReturnsTrue', () => {
    expect(hasPublicLink({ docs_url: 'https://example.org/docs' })).toBe(true);
    expect(hasPublicLink({ docs_url: 'javascript:alert(1)' })).toBe(false);
    expect(hasPublicLink({})).toBe(false);
  });
});
