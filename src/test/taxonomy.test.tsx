import React from 'react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import '@/i18n/config';
import { CATEGORIES, TYPES, classifyFanar, taxonomyFromNames } from '@/lib/taxonomy';
import { languageOptions, matchesNode, parseCatalogQuery, sortResources, withQuery } from '@/lib/catalogQuery';
import { languageList } from '@/lib/format';
import { toDesignResource, type PayloadResourceDoc } from '@/lib/payloadResources';
import { mockRepo } from '@/lib/supabase';
import { Catalog } from '@/views/Catalog';
import { Categories } from '@/views/Categories';
import { ResourceCard } from '@/components/resources/ResourceCard';
import type { Resource } from '@/types';

const doc = (id: number, over: Partial<PayloadResourceDoc> = {}): PayloadResourceDoc => ({
  id,
  name: `Resource ${id}`,
  slug: `resource-${id}`,
  type: 'tafsir',
  description: 'd',
  short_description: 's',
  image: null,
  documentation_url: null,
  github_url: null,
  website_url: null,
  license: 'MIT',
  itqan_badge: false,
  status: 'published',
  version: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...over,
});
const tafsir = { taxonomy_type: 'Text', taxonomy_category: 'Mushaf', taxonomy_subcategory: 'Tafsir' };
const api = { taxonomy_type: 'API', taxonomy_category: 'Tools & Settings', taxonomy_subcategory: 'Developer Tools' };
const params = (q: string) => new URLSearchParams(q);

describe('taxonomy lookup', () => {
  it('taxonomyFromNames_EveryNameInTheSharedFile_Resolves', () => {
    for (const type of TYPES)
      for (const c of CATEGORIES)
        for (const s of c.subcategories)
          expect(taxonomyFromNames(type.en, c.en, s.en)).toEqual({ type: type.id, category: c.id, subcategory: s.id });
  });

  it('taxonomyFromNames_EitherApostrophe_Resolves', () => {
    for (const mark of ["'", '’']) {
      expect(taxonomyFromNames('Text', 'Mushaf', `Scripts & Qira${mark}at`)?.subcategory).toBe('scripts-qiraat');
    }
  });

  it.each([
    ['Text', 'Recitation', 'Tafsir'], // subcategory of another category
    ['Nope', 'Mushaf', 'Tafsir'],
    ['Text', 'Mushaf', 'Nope'],
    ['Text', 'Mushaf', ''],
    [undefined, 'Mushaf', 'Tafsir'],
  ])('taxonomyFromNames_%s_%s_%s_IsUnclassified', (type, category, subcategory) => {
    expect(taxonomyFromNames(type, category, subcategory)).toBeUndefined();
  });

  it('classifyFanar_UnknownCategory_IsUnclassifiedAndLoggedOnce', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(classifyFanar(1, 'brand-new')).toBeUndefined();
    expect(classifyFanar(2, 'brand-new')).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});

describe('catalog query: taxonomy params', () => {
  it.each([
    ['category=cat_quran_sources', 'mushaf', '', []],
    ['category=cat_recitations', 'recitation', '', []],
    ['category=cat_tafsir', 'mushaf', 'tafsir', []],
    ['category=cat_translations', 'mushaf', 'translations', []],
    ['category=cat_fonts', 'mushaf', 'fonts-typography', []],
    ['category=cat_datasets', '', '', ['dataset']],
    ['category=cat_dev', '', '', ['library', 'api', 'tool']],
    ['subcategory=tajweed', 'recitation', 'tajweed', []],
    ['category=mushaf&subcategory=tajweed', 'recitation', 'tajweed', []],
    ['category=unclassified', 'unclassified', '', []],
    ['category=nope&subcategory=nope&kind=nope', '', '', []],
  ])('parseCatalogQuery_%s', (query, category, subcategory, kinds) => {
    expect(parseCatalogQuery(params(query))).toMatchObject({ category, subcategory, kinds });
  });

  it('parseCatalogQuery_TypeParam_KeepsItsResourceTypeMeaning', () => {
    expect(parseCatalogQuery(params('type=audio'))).toMatchObject({ types: ['audio'], kinds: [] });
  });

  it('withQuery_ClearingALegacySection_RemovesIt', () => {
    expect(withQuery(params('category=cat_tafsir'), { category: '', subcategory: '' }).toString()).toBe('');
    expect(withQuery(params('category=cat_dev'), { kinds: [] }).toString()).toBe('');
  });
});

describe('one spelling per language', () => {
  it('languageList_CodeSuffixesPlaceholdersAndDuplicates_AreFolded', () => {
    expect(languageList(['Arabic (ar)', 'Arabic', 'Akan (Asante) (ak)', 'Not applicable', 'left-to-right'])).toEqual(['Arabic', 'Akan (Asante)']);
    expect(languageList(['Not specified'])).toBeUndefined();
  });

  it('languageOptions_Variants_HaveDistinctLabelsInBothLocales', () => {
    const list = [toDesignResource(doc(1, { languages: ['Spanish (es)', 'Spanish (Latin American) (es)', 'Filipino (Bisayan)', 'Filipino (Maguindanaon)'] }))];
    for (const en of [true, false]) {
      const labels = languageOptions(list, en).map((o) => o.label);
      expect(new Set(labels).size).toBe(4);
    }
  });

  it('parseCatalogQuery_OldLanguageLink_MatchesTheFoldedName', () => {
    expect(parseCatalogQuery(params('language=Urdu+(ur)')).languages).toEqual(['Urdu']);
  });
});

describe('newest first', () => {
  const r = (id: string, created_at: string, source_last_updated?: string) => ({ id, created_at, source_last_updated, title_ar: id }) as Resource;

  it('sortResources_Newest_SameDayUsesSourceDateThenId', () => {
    const list = [
      r('payload_1', '2026-11-24T10:00:02Z', '2020-01-01'),
      r('cms_1', ''),
      r('payload_2', '2026-11-24T10:00:01Z', '2025-01-01'),
      r('payload_10', '2026-11-24T10:00:00Z'),
      r('payload_3', '2026-11-24T10:00:03Z'),
      r('payload_4', '2026-08-02T10:00:00Z', '2026-01-01'),
    ];
    const order = ['payload_2', 'payload_1', 'payload_10', 'payload_3', 'payload_4', 'cms_1'];
    expect(sortResources(list, 'newest').map((x) => x.id)).toEqual(order);
    expect(sortResources([...list].reverse(), 'newest').map((x) => x.id)).toEqual(order);
  });
});

describe('library and categories pages', () => {
  beforeAll(() => {
    mockRepo.setLiveResources([toDesignResource(doc(1, tafsir)), toDesignResource(doc(2, api)), toDesignResource(doc(3))]);
  });

  const Where = () => <output data-testid="where">{useLocation().search}</output>;
  const open = (url: string) =>
    render(
      <MemoryRouter initialEntries={[url]}>
        <Catalog />
        <Where />
      </MemoryRouter>,
    );
  const headings = () => [...document.querySelectorAll('section h2')].map((h) => h.textContent);
  const card = (n: number) => screen.queryByRole('heading', { level: 3, name: `Resource ${n}` });

  it('Catalog_NoFilter_ShowsSevenCategoriesInOrderThenUnclassified', () => {
    open('/resources');
    expect(headings()).toEqual([...CATEGORIES.map((c) => c.ar), 'غير مصنفة']);
    expect(screen.getAllByText('لا توجد موارد هنا بعد')).toHaveLength(5);
    expect(screen.getAllByRole('link', { name: 'اقترح موردًا' })[0]).toHaveAttribute('href', '/contact');
    for (const n of [1, 2, 3]) expect(card(n)).toBeInTheDocument();
  });

  it('Catalog_Subcategory_FiltersTheListAndTheChipRemovesIt', () => {
    open('/resources?subcategory=tafsir');
    expect(card(1)).toBeInTheDocument();
    expect(card(2)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'إزالة التصفية: المصحف / التفسير' }));
    expect(screen.getByTestId('where')).toHaveTextContent('');
    expect(card(2)).toBeInTheDocument();
  });

  it('Catalog_EmptySubcategory_StaysVisibleWithTheApprovedCopy', () => {
    open('/resources?subcategory=leaderboards');
    expect(headings()).toHaveLength(1);
    expect(screen.getByText('لا توجد موارد هنا بعد')).toBeInTheDocument();
  });

  it('Catalog_SearchWithNoHit_ShowsNoResultsNotEmptySections', () => {
    open('/resources?search=zzzz');
    expect(screen.queryByText('لا توجد موارد هنا بعد')).not.toBeInTheDocument();
    expect(screen.getByText('لا توجد نتائج لـ "zzzz"')).toBeInTheDocument();
  });

  it('Catalog_KindApi_ListsOnlyApis', () => {
    open('/resources?kind=api');
    expect(card(2)).toBeInTheDocument();
    expect(card(1)).not.toBeInTheDocument();
    expect(card(3)).not.toBeInTheDocument();
  });

  it('Catalog_OldSectionLink_SelectsThatList', () => {
    open('/resources#section-cat_tafsir');
    expect(screen.getByTestId('where')).toHaveTextContent('?subcategory=tafsir');
    expect(card(2)).not.toBeInTheDocument();
  });

  it('Catalog_Tree_CountsMatchTheRecordsUnderEachNode', () => {
    open('/resources');
    const tree = screen.getByRole('navigation', { name: 'فهرس الأقسام' });
    expect(within(tree).getByText('التفسير').closest('button')).toHaveTextContent('1');
    expect(mockRepo.getResources().filter((r) => matchesNode(r, 'mushaf', ''))).toHaveLength(1);
  });

  it('Categories_ShowsEverySubcategoryAndTheUnclassifiedCount', () => {
    render(
      <MemoryRouter>
        <Categories />
      </MemoryRouter>,
    );
    for (const c of CATEGORIES)
      for (const s of c.subcategories) expect(document.querySelector(`a[href="/resources?subcategory=${s.id}"]`)).not.toBeNull();
    expect(screen.getByRole('link', { name: /غير مصنفة/ })).toHaveTextContent('1');
  });
});

describe('resource card chips', () => {
  const card = (over: Partial<PayloadResourceDoc>, isCompact: boolean) =>
    render(
      <MemoryRouter>
        <ResourceCard resource={toDesignResource(doc(1, over)) as Resource} isCompact={isCompact} />
      </MemoryRouter>,
    );

  it.each([false, true])('ResourceCard_Classified_ShowsTypeAndSubcategory_compact_%s', (isCompact) => {
    const view = card(api, isCompact);
    expect(view.getByText(/^(API|واجهة برمجية \(API\))$/)).toBeTruthy();
    expect(view.getByText(/^(Developer Tools|أدوات المطورين)$/)).toBeTruthy();
  });

  it('ResourceCard_Unclassified_ShowsNoChips', () => {
    expect(card({}, false).queryByText(/^(Developer Tools|أدوات المطورين)$/)).toBeNull();
  });
});
