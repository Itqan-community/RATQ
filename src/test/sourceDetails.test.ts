import { describe, expect, it } from 'vitest';
import { groupTechRows, sourceRows } from '@/lib/sourceDetails';
import type { Resource } from '@/types';

const res = (o: Partial<Resource>): Resource => ({ id: 'payload_1', slug: 's', ...o }) as Resource;
const keys = (r: Resource, en = false) => sourceRows(r, en).map((x) => x.key);
const val = (r: Resource, key: string, en = false) => sourceRows(r, en).find((x) => x.key === key)?.value;

describe('groupTechRows', () => {
  const row = (key: string, ...value: unknown[]) => ({ key, value: value.length ? value[0] : key });

  it('groupTechRows_MixedRows_EssentialsInFixedOrderRestGrouped', () => {
    const rows = ['status', 'verified_on', 'version', 'domain', 'base_url', 'updated', 'languages', 'publisher', 'type', 'riwayah']
      .map((k) => row(k));
    const { essentials, groups } = groupTechRows(rows);
    expect(essentials.map((r) => r.key)).toEqual(['type', 'publisher', 'riwayah', 'languages', 'version', 'updated', 'verified_on']);
    expect(groups.map((g) => [g.group, g.rows.map((r) => r.key)])).toEqual([
      ['content', ['domain']], ['api', ['base_url']], ['other', ['status']],
    ]);
  });

  it('groupTechRows_EmptyValues_Dropped', () => {
    const { essentials, groups } = groupTechRows([row('type'), row('version', undefined), row('domain', ''), row('riwayah', null)]);
    expect(essentials.map((r) => r.key)).toEqual(['type']);
    expect(groups).toEqual([]);
  });

  it('groupTechRows_OnlyEssentials_NoGroups', () =>
    expect(groupTechRows([row('type'), row('publisher')]).groups).toEqual([]));
});

describe('sourceRows', () => {
  it('sourceRows_NotSheetImported_ReturnsNothing', () => {
    expect(sourceRows(res({ has_api: 'yes' }), false)).toEqual([]);
  });
  it('sourceRows_ImportedWithoutValues_KeepsCoreRowsEmptyForNotStated', () => {
    const r = res({ sheet_id: 'S1' });
    expect(keys(r)).toContain('domain');
    expect(val(r, 'domain')).toBeUndefined();
    expect(keys(r)).not.toContain('base_url'); // has_api unknown: no API rows
  });
  it('sourceRows_HasApiNo_HidesApiRows_YesShowsThem', () => {
    expect(keys(res({ sheet_id: 'S', has_api: 'no' }))).not.toContain('base_url');
    const yes = res({ sheet_id: 'S', has_api: 'yes', api: { base_url: 'https://a.test', rate_limits: { en: '10/s' } } });
    expect(keys(yes)).toEqual(expect.arrayContaining(['base_url', 'rate_limits', 'authentication']));
    expect(val(yes, 'base_url')).toBe('https://a.test');
  });
  it('sourceRows_Language_PicksEnglishThenFallsBackToArabic', () => {
    const r = res({ sheet_id: 'S', attribution: { ar: 'عربي', en: 'English' }, scholarly_review: { ar: 'مراجعة' } });
    expect(val(r, 'attribution', true)).toBe('English');
    expect(val(r, 'attribution')).toBe('عربي');
    expect(val(r, 'review', true)).toBe('مراجعة');
  });
  it('sourceRows_Riwayah_KeepsFullCellTextWithNotes', () => {
    const r = res({ sheet_id: 'S', riwayah: { ar: 'حفص عن عاصم، قالون عن نافع (صور مصحف)', en: 'Hafs from Asim, Qalun from Nafi (mushaf images)' } });
    expect(val(r, 'riwayah')).toBe('حفص عن عاصم، قالون عن نافع (صور مصحف)');
    expect(val(r, 'riwayah', true)).toBe('Hafs from Asim, Qalun from Nafi (mushaf images)');
  });
  it('sourceRows_LinksAndFormats_LeftToTheButtonsAndCard', () => {
    const r = res({ sheet_id: 'S', has_api: 'yes', docs_url: 'https://d.test', download_url: 'https://f.test', repository_url: 'https://g.test', api: { data_formats: ['JSON'] } });
    for (const k of ['docs', 'download', 'repository', 'data_formats']) expect(keys(r)).not.toContain(k);
  });
  it('sourceRows_ListsJoined', () => {
    const r = res({ sheet_id: 'S', source_languages: ['Arabic', 'English'] });
    expect(val(r, 'languages', true)).toBe('Arabic, English');
    const ar = new Intl.DisplayNames('ar', { type: 'language' });
    expect(val(r, 'languages')).toBe(`${ar.of('ar')}، ${ar.of('en')}`);
  });
});
