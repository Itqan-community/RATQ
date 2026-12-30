import React from 'react';
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n, { resources } from '@/i18n/config';
import { CATEGORIES, CATEGORY_ICONS, subcategoryById, categoryById, typeById } from '@/lib/taxonomy';
import { toDesignResource, type PayloadResourceDoc } from '@/lib/payloadResources';
import { mockRepo } from '@/lib/supabase';
import { useThemeStore } from '@/store/useThemeStore';
import { Home } from '@/views/Home';
import { Catalog } from '@/views/Catalog';
import { Categories } from '@/views/Categories';
import { QuranTechPeriodicTable } from '@/components/home/QuranTechPeriodicTable';
import { NewestResources } from '@/components/home/NewestResources';
import { HeroDepthCarousel } from '@/components/home/HeroDepthCarousel';

// Colour pictographs only: text symbols such as ⌘ and ↗ are not emoji.
const EMOJI = /\p{Emoji_Presentation}|\uFE0F/u;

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

const show = (node: React.ReactNode, url = '/') => render(<MemoryRouter initialEntries={[url]}>{node}</MemoryRouter>);
const hrefs = () => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href'));

beforeAll(() => {
  // jsdom has no ResizeObserver; the depth carousel only uses it to scale its cards.
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  mockRepo.setLiveResources([
    toDesignResource(doc(1, { taxonomy_type: 'Text', taxonomy_category: 'Mushaf', taxonomy_subcategory: 'Tafsir' })),
    toDesignResource(doc(2)),
  ]);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  useThemeStore.setState({ heroLayout: 'third' });
  await i18n.changeLanguage('ar');
});

describe('home page matches the earlier layout', () => {
  it('Home_Sections_AreHeroStripMetricsThenPeriodicTable', () => {
    show(<Home />);
    const strip = screen.getByRole('list', { name: i18n.t('site:home.latest_title') });
    const metric = screen.getByText(i18n.t('site:taxonomy.stat_resources'));
    const periodic = screen.getByRole('heading', { name: i18n.t('site:periodic.title') });
    const after = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(after(strip, metric)).toBe(true);
    expect(after(metric, periodic)).toBe(true);
    for (const c of CATEGORIES) expect(hrefs()).not.toContain(`/resources?category=${c.id}`);
  });

  it('Home_Stats_AreLinkedCardsWithBrowse', () => {
    show(<Home />);
    const card = screen.getByText(i18n.t('site:taxonomy.stat_resources')).closest('a');
    expect(card).toHaveAttribute('href', '/resources');
    expect(card).toHaveTextContent(i18n.t('site:taxonomy.browse'));
  });

  it.each(['split', 'centered'] as const)('Home_Saved_%s_Layout_RendersWithoutTheStrip', (heroLayout) => {
    useThemeStore.setState({ heroLayout });
    show(<Home />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: i18n.t('site:home.latest_title') })).toBeNull();
  });
});

describe('periodic table', () => {
  const names = [
    categoryById('mushaf')!,
    categoryById('recitation')!,
    subcategoryById('tafsir')!,
    subcategoryById('translations')!,
    subcategoryById('tajweed')!,
    ...['font', 'api', 'library', 'dataset', 'tool'].map((id) => typeById(id)!),
  ];

  it.each(['ar', 'en'] as const)('PeriodicTable_Names_ComeFromTheTaxonomy_%s', async (lng) => {
    await i18n.changeLanguage(lng);
    show(<QuranTechPeriodicTable />);
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(headings).toHaveLength(11);
    for (const n of names) expect(headings).toContain(n[lng]);
  });

  it('PeriodicTable_TafsirCell_CountEqualsTheListItOpens', () => {
    const table = show(<QuranTechPeriodicTable />);
    const count = i18n.t('site:periodic.count', { count: 2 });
    expect(document.querySelector('a[href="/resources?type=tafsir"]')).toHaveTextContent(count);
    table.unmount();
    show(<Catalog />, '/resources?type=tafsir');
    for (const n of [1, 2]) expect(screen.getByRole('heading', { level: 3, name: `Resource ${n}` })).toBeInTheDocument();
  });
});

describe('hero card wizard link', () => {
  it('HeroCarousel_Production_LinksToTheLibrary', () => {
    vi.stubEnv('NEXT_PUBLIC_PAYLOAD_API_URL', 'https://api.example.test');
    show(<HeroDepthCarousel />);
    expect(hrefs()).toContain('/resources');
    expect(hrefs()).not.toContain('/resources/wizard');
  });

  it('HeroCarousel_LocalOrBeta_KeepsTheWizard', () => {
    vi.stubEnv('NEXT_PUBLIC_PAYLOAD_API_URL', '');
    show(<HeroDepthCarousel />);
    expect(hrefs()).toContain('/resources/wizard');
  });
});

describe('hero cards stay readable on phones', () => {
  it.each([288, 358, 408])('HeroCarousel_%spxWide_DrawsCardsAtFullSize', (width) => {
    globalThis.ResizeObserver = class {
      constructor(private cb: ResizeObserverCallback) {}
      observe() { this.cb([{ contentRect: { width } } as ResizeObserverEntry], this); }
      unobserve() {}
      disconnect() {}
    };
    show(<HeroDepthCarousel />);
    const card = document.querySelector<HTMLElement>('.depth-carousel__card')!;
    expect(card.style.transform).toContain('scale(1)');
  });
});

describe('line icons instead of emoji', () => {
  it('CategoryIcons_EveryCategory_HasOne', () => {
    for (const c of CATEGORIES) expect(typeof CATEGORY_ICONS[c.id]).toBe('object');
  });

  it.each([
    ['library', <Catalog key="c" />],
    ['categories', <Categories key="g" />],
  ])('%s_Page_DrawsIconsNotEmoji', (_name, page) => {
    show(page);
    expect(document.body.textContent).not.toMatch(EMOJI);
    expect(document.querySelectorAll('svg.lucide-brain').length).toBeGreaterThan(0);
  });

  it('Locales_HaveNoEmoji', () => {
    expect(JSON.stringify(resources)).toContain('Tip:');
    expect(JSON.stringify(resources)).not.toMatch(EMOJI);
  });
});

describe('categories cards', () => {
  it('Categories_Card_HasCountAndExploreLinkWithoutNestedAnchors', () => {
    show(<Categories />);
    expect(document.querySelector('a a')).toBeNull();
    for (const c of CATEGORIES) expect(hrefs()).toContain(`/resources?category=${c.id}`);
    expect(screen.getAllByText(i18n.t('site:categories.c02'))).toHaveLength(CATEGORIES.length);
  });
});

describe('latest strip arrows', () => {
  // jsdom has no layout, so the row's sizes are stubbed: 1000 wide, 2000 of content.
  const layout = () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(2000);
  };
  const arrow = (key: 'ui.prev' | 'ui.next') => screen.queryByRole('button', { name: i18n.t(key, { ns: 'site' }) });
  const scrollTo = (left: number) => {
    const row = screen.getByRole('list');
    Object.defineProperty(row, 'scrollLeft', { configurable: true, value: left });
    fireEvent.scroll(row);
  };

  it.each([['en', 1], ['ar', -1]])('LatestStrip_Arrows_ScrollInReadingDirection (%s)', async (lang, sign) => {
    await i18n.changeLanguage(lang);
    layout();
    const scrollBy = vi.fn();
    Element.prototype.scrollBy = scrollBy;
    show(<NewestResources />);
    scrollTo(500 * sign);
    fireEvent.click(arrow('ui.next')!);
    fireEvent.click(arrow('ui.prev')!);
    expect(scrollBy.mock.calls.map((c) => Math.sign(c[0].left))).toEqual([sign, -sign]);
    expect(scrollBy.mock.instances[0]).toBe(screen.getByRole('list'));
  });

  it.each([['en', 1], ['ar', -1]])('LatestStrip_AtEitherEnd_HidesThatArrow (%s)', async (lang, sign) => {
    await i18n.changeLanguage(lang);
    layout();
    show(<NewestResources />);
    expect(arrow('ui.prev')).toBeNull();
    expect(arrow('ui.next')).not.toBeNull();
    scrollTo(1000 * sign);
    expect(arrow('ui.prev')).not.toBeNull();
    expect(arrow('ui.next')).toBeNull();
  });
});
