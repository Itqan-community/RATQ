// src/views/Catalog.tsx
// Canonical Resource Library - taxonomy tree and filters beside one section per category
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { mockRepo } from '@/lib/supabase';
import { TaxonomyTree } from '@/components/resources/TaxonomyTree';
import { CATEGORIES, CATEGORY_ICONS, UNCLASSIFIED, categoryById, categoryOfSubcategory, subcategoryById, taxonomyName, typeById } from '@/lib/taxonomy';
import { RESOURCE_TYPES } from '@/lib/constants';
import { languageName } from '@/lib/format';
import { Resource } from '@/types';
import { ResourceCard } from '@/components/resources/ResourceCard';
import { ResourceFilters } from '@/components/resources/ResourceFilters';
import { CatalogWizardHelper } from '@/components/resources/CatalogWizardHelper';
import { useCatalogStore } from '@/store/useCatalogStore';
import { showTrustSignals, trustCopy } from '@/lib/mockRoutes';
import {
  domainKeys,
  domainOptions,
  hasApiKeys,
  hasApiOptions,
  kindKeys,
  kindOptions,
  languageKeys,
  languageOptions,
  matchesFacet,
  matchesLicenseFilter,
  matchesNode,
  matchesPublisherFilter,
  matchesSearch,
  parseCatalogQuery,
  publisherKey,
  publisherOptions,
  resolveRiwayat,
  showImagesOnly,
  riwayahKeys,
  riwayahOptions,
  sortResources,
  withQuery,
  CC_LICENSE_ROWS,
  NO_PUBLISHER_VALUE,
  SORT_OPTIONS,
  type CatalogQuery,
  type SortOption,
} from '@/lib/catalogQuery';
import {
  Search,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  SlidersHorizontal,
  X,
  RotateCcw,
  ShieldCheck,
  Shield,
  Award,
  Crown,
  Unlock,
  Lock,
  Building2,
  Check,
} from 'lucide-react';

const BADGE_FILTER_OPTIONS = [
  { id: 'gold', icon: Crown, color: 'text-amber-500' },
  { id: 'certified', icon: Award, color: 'text-cyan-600 dark:text-cyan-400' },
  { id: 'verified', icon: ShieldCheck, color: 'text-qtd-600 dark:text-qtd-400' },
  { id: 'basic', icon: Shield, color: 'text-fg-subtle' },
];

const ACCESS_FILTER_OPTIONS = [
  { id: 'open', icon: Unlock },
  { id: 'request', icon: Lock },
  { id: 'institutional', icon: Building2 },
];

export const Catalog: React.FC = () => {
  const { t, i18n } = useTranslation('site');
  const en = i18n.language === 'en';
  const [searchParams, setSearchParams] = useSearchParams();
  const allResources = useMemo(() => mockRepo.getResources(), []);
  const query = useMemo(() => parseCatalogQuery(searchParams), [searchParams]);
  const { search: searchQuery, types: selectedTypes, licenses: selectedLicenseValues, publishers: selectedPublishers, domains, languages, hasApi, sort } = query;
  const { category, subcategory, kinds } = query;
  // Back/Forward or a link changing ?search updates the box; typing replaces the entry so history is not flooded.
  const [searchDraft, setSearchDraft] = useState(searchQuery);
  useEffect(() => setSearchDraft(searchQuery), [searchQuery]);
  const updateQuery = (patch: Partial<CatalogQuery>, replace = false) =>
    setSearchParams(withQuery(searchParams, patch), { replace });
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Dropdown states for toolbar filters
  const [isBadgeDropdownOpen, setIsBadgeDropdownOpen] = useState(false);
  const [isAccessDropdownOpen, setIsAccessDropdownOpen] = useState(false);
  const badgeDropdownRef = useRef<HTMLDivElement>(null);
  const accessDropdownRef = useRef<HTMLDivElement>(null);

  // Connect to catalog store for advanced filters
  const {
    selectedAccess,
    toggleAccess,
    selectedBadges,
    toggleBadge,
    selectedTech,
    toggleTech,
    commercialOnly,
    setCommercialOnly,
    resetFilters: resetStoreFilters,
    isCompact,
  } = useCatalogStore();

  const resetFilters = () => {
    resetStoreFilters();
    updateQuery({ search: '', category: '', subcategory: '', kinds: [], types: [], licenses: [], publishers: [], domains: [], riwayat: [], languages: [], hasApi: [], sort: 'relevance' });
  };
  const publishers = useMemo(() => publisherOptions(allResources, en), [allResources, en]);
  const facets = useMemo(
    () => ({
      domains: domainOptions(allResources, en),
      riwayat: riwayahOptions(allResources, en),
      languages: languageOptions(allResources, en),
      hasApi: hasApiOptions(allResources),
      kinds: kindOptions(allResources, en),
    }),
    [allResources, en],
  );
  // The URL may hold short or whole-cell values from older links: match, count and tick boxes on the resolved names.
  const riwayat = useMemo(() => resolveRiwayat(query.riwayat, facets.riwayat.map((o) => o.key)), [query, facets]);
  const facetCount = kinds.length + domains.length + riwayat.length + languages.length + hasApi.length;
  // A license row counts once however many raw values it stores in the URL.
  const selectedLicenseRows = CC_LICENSE_ROWS.filter((row) => row.values.some((v) => selectedLicenseValues.includes(v))).length;

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        badgeDropdownRef.current &&
        !badgeDropdownRef.current.contains(event.target as Node)
      ) {
        setIsBadgeDropdownOpen(false);
      }
      if (
        accessDropdownRef.current &&
        !accessDropdownRef.current.contains(event.target as Node)
      ) {
        setIsAccessDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Active filters other than the tree selection
  const activeFiltersCount =
    selectedTypes.length +
    selectedLicenseRows +
    selectedPublishers.length +
    facetCount +
    selectedAccess.length +
    selectedBadges.length +
    selectedTech.length +
    (commercialOnly ? 1 : 0);
  const totalActive = activeFiltersCount + (category ? 1 : 0);

  // Comprehensive filter matching
  // Everything except the tree selection, so the tree can count what each node would show.
  const matched = useMemo(() => {
    const list = allResources.filter((r) => {
      // 1. Text Search Query (Arabic-normalized, name + description in both languages)
      if (!matchesSearch(r, searchQuery)) return false;

      // 2. Resource Type Filter
      if (selectedTypes.length > 0 && !selectedTypes.includes(r.resource_type)) {
        return false;
      }

      // 3. License Filter (live semantics: untracked licenses are never hidden)
      if (!matchesLicenseFilter(r.license_spdx ?? '', selectedLicenseValues)) {
        return false;
      }

      // 3b. Publisher Filter
      if (!matchesPublisherFilter(publisherKey(r), selectedPublishers)) {
        return false;
      }

      // 3c. Taxonomy type and Sources-sheet facets
      if (
        !matchesFacet(kindKeys(r), kinds) ||
        !matchesFacet(domainKeys(r), domains) ||
        !matchesFacet(riwayahKeys(r), riwayat) ||
        !matchesFacet(languageKeys(r), languages) ||
        !matchesFacet(hasApiKeys(r), hasApi)
      ) {
        return false;
      }

      // 4. Access Level Filter
      if (selectedAccess.length > 0 && !selectedAccess.includes(r.access_level)) {
        return false;
      }

      // 5. Itqan Badges Filter
      if (selectedBadges.length > 0 && !selectedBadges.includes(r.itqan_level)) {
        return false;
      }

      // 6. Tech Stack Filter
      if (
        selectedTech.length > 0 &&
        !selectedTech.some((tech) => r.tech_stack?.includes(tech))
      ) {
        return false;
      }

      // 7. Commercial Only
      if (commercialOnly && r.license_id !== 'lic_mit' && r.license_id !== 'lic_apache2') {
        return false;
      }

      return true;
    });
    return sortResources(list, sort);
  }, [
    allResources,
    searchQuery,
    sort,
    selectedTypes,
    selectedLicenseValues,
    selectedPublishers,
    kinds,
    domains,
    riwayat,
    languages,
    hasApi,
    selectedAccess,
    selectedBadges,
    selectedTech,
    commercialOnly,
  ]);
  const filteredResources = useMemo(() => matched.filter((r) => matchesNode(r, category, subcategory)), [matched, category, subcategory]);

  // Sections: the seven categories, or the subcategories of the chosen one. An empty node stays visible only when
  // the catalog itself has nothing for it; nodes emptied by a search or filter are left out.
  const narrowed = Boolean(searchQuery.trim()) || activeFiltersCount > 0;
  const unclassifiedNode = { id: UNCLASSIFIED, name: t('taxonomy.unclassified'), icon: undefined, category: UNCLASSIFIED, subcategory: '' };
  const parent = categoryById(category);
  const nodes = parent
    ? parent.subcategories
        .filter((s) => !subcategory || s.id === subcategory)
        .map((s) => ({ id: s.id, name: taxonomyName(s, en), icon: CATEGORY_ICONS[parent.id], category: parent.id, subcategory: s.id }))
    : category === UNCLASSIFIED
      ? [unclassifiedNode]
      : [...CATEGORIES.map((c) => ({ id: c.id, name: taxonomyName(c, en), icon: CATEGORY_ICONS[c.id], category: c.id, subcategory: '' })), unclassifiedNode];
  const sections = nodes
    .map((node) => ({
      ...node,
      items: matched.filter((r) => matchesNode(r, node.category, node.subcategory)),
      empty: !allResources.some((r) => matchesNode(r, node.category, node.subcategory)),
    }))
    .filter((s) => s.items.length > 0 || (s.id !== UNCLASSIFIED && s.empty && (!narrowed || s.id === subcategory)));

  const selectNode = (nextCategory: string, nextSubcategory: string) => {
    updateQuery({ category: nextCategory, subcategory: nextSubcategory });
    setIsFilterDrawerOpen(false);
  };

  // Active choices as removable chips
  const without = (list: string[], values: string[]) => list.filter((v) => !values.includes(v));
  const selectedSub = subcategoryById(subcategory);
  const nodeLabel = selectedSub
    ? `${taxonomyName(categoryOfSubcategory(subcategory)!, en)} / ${taxonomyName(selectedSub, en)}`
    : parent
      ? taxonomyName(parent, en)
      : t('taxonomy.unclassified');
  const chips: { key: string; label: string; remove: () => void }[] = [
    ...(category ? [{ key: 'node', label: nodeLabel, remove: () => updateQuery({ category: '', subcategory: '' }) }] : []),
    ...kinds.map((k) => ({ key: `kind-${k}`, label: taxonomyName(typeById(k)!, en), remove: () => updateQuery({ kinds: without(kinds, [k]) }) })),
    ...selectedTypes.map((code) => {
      const type = RESOURCE_TYPES.find((x) => x.code === code);
      return { key: `type-${code}`, label: (en ? type?.name_en : type?.name_ar) ?? code, remove: () => updateQuery({ types: without(selectedTypes, [code]) }) };
    }),
    ...CC_LICENSE_ROWS.filter((row) => row.values.some((v) => selectedLicenseValues.includes(v))).map((row) => ({
      key: `license-${row.id}`,
      label: row.values[0],
      remove: () => updateQuery({ licenses: without(selectedLicenseValues, row.values) }),
    })),
    ...selectedPublishers.map((key) => ({
      key: `publisher-${key}`,
      label: key === NO_PUBLISHER_VALUE ? t('filters.no_publisher') : publishers.find((x) => x.key === key)?.name ?? key,
      remove: () => updateQuery({ publishers: without(selectedPublishers, [key]) }),
    })),
    ...domains.map((k) => ({ key: `domain-${k}`, label: facets.domains.find((o) => o.key === k)?.label ?? k, remove: () => updateQuery({ domains: without(domains, [k]) }) })),
    ...riwayat.map((k) => ({ key: `riwayah-${k}`, label: facets.riwayat.find((o) => o.key === k)?.label ?? k, remove: () => updateQuery({ riwayat: without(riwayat, [k]) }) })),
    ...languages.map((k) => ({ key: `language-${k}`, label: languageName(k, en), remove: () => updateQuery({ languages: without(languages, [k]) }) })),
    ...hasApi.map((k) => ({ key: `api-${k}`, label: `${t('filters.has_api')}: ${t(`filters.api_${k}`)}`, remove: () => updateQuery({ hasApi: without(hasApi, [k]) }) })),
    ...selectedAccess.map((k) => ({ key: `access-${k}`, label: t(`catalog.access_${k}`), remove: () => toggleAccess(k) })),
    ...selectedBadges.map((k) => ({ key: `badge-${k}`, label: t(`catalog.badge_${k}`), remove: () => toggleBadge(k) })),
    ...selectedTech.map((k) => ({ key: `tech-${k}`, label: k, remove: () => toggleTech(k) })),
    ...(commercialOnly ? [{ key: 'commercial', label: t('filters.commercial'), remove: () => setCommercialOnly(false) }] : []),
  ];

  // Old section links (#section-cat_tafsir) and the home figures' links (#filter-languages).
  const { hash } = useLocation();
  useEffect(() => {
    if (hash.startsWith('#section-')) {
      const next = new URLSearchParams(searchParams);
      next.set('category', hash.slice('#section-'.length));
      setSearchParams(withQuery(next, {}), { replace: true });
    }
    if (!hash.startsWith('#filter-')) return;
    if (!window.matchMedia?.('(min-width: 1024px)').matches) setIsFilterDrawerOpen(true);
    const timer = window.setTimeout(() => {
      const groups = document.querySelectorAll<HTMLElement>(`[data-facet="${hash.slice('#filter-'.length)}"]`);
      groups[groups.length - 1]?.scrollIntoView?.({ block: 'nearest' }); // the drawer's copy when it is open
    }, 100);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isFilterDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterDrawerOpen]);

  const toggleCategoryExpand = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tree = <TaxonomyTree list={matched} category={category} subcategory={subcategory} onSelect={selectNode} />;
  const filters = <ResourceFilters className="lg:w-full" url={{ query: { ...query, riwayat }, onChange: updateQuery, publishers, ...facets }} />;

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 py-6 w-full text-start">
      {/* Breadcrumb & Page Header */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center gap-2 text-sm text-fg-subtle mb-3">
          <Link to="/" className="hover:text-qtd-700 transition-colors">
            {t('catalog.home')}
          </Link>
          <span>/</span>
          <span className="text-qtd-700 font-bold">{t('catalog.library')}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-fg">
          {t('catalog.title')}
        </h1>
        <p className="text-base text-fg-subtle mt-1">
          {t(trustCopy('catalog.subtitle'))}
        </p>

        {/* Smart Wizard Helper Banner */}
        <div className="pt-2">
          <CatalogWizardHelper className="mb-0" />
        </div>
      </div>

      {/* Sticky Toolbar: Search & Advanced Filters & Dropdowns */}
      <div className="sticky top-16 z-30 mb-8 p-3 rounded-2xl border border-border bg-canvas/95 backdrop-blur-md shadow-xs transition-colors flex flex-wrap items-center justify-between gap-3">
        {/* Quick Search Input */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-fg-subtle absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchDraft}
            onChange={(e) => {
              setSearchDraft(e.target.value);
              updateQuery({ search: e.target.value }, true);
            }}
            placeholder={t('catalog.search_placeholder')}
            aria-label={t('catalog.search_aria')}
            className="w-full ps-9 pe-8 py-2 rounded-xl border border-border bg-subtle/50 text-sm placeholder:text-fg-subtle focus:outline-none focus:border-qtd-500 focus:bg-canvas transition-all"
          />
          {searchDraft && (
            <button
              type="button"
              onClick={() => updateQuery({ search: '' })}
              aria-label={t('catalog.clear_search')}
              className="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-fg-subtle hover:text-fg hover:bg-subtle cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Trigger Buttons & Results Counter (All on the same line) */}
        <div className="relative flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Active Filter Indicator Tag (Reset All) */}
          {totalActive > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-qtd-50 dark:bg-qtd-950/80 border border-qtd-200 dark:border-qtd-800 text-qtd-700 dark:text-qtd-300 text-sm font-semibold hover:bg-qtd-100 transition-colors cursor-pointer"
              title={t('catalog.clear_all_filters')}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t('catalog.reset_count', { count: totalActive })}</span>
            </button>
          )}

          {/* Phones: one drawer holds the tree and the filters (the desktop sidebar) */}
          <button
            type="button"
            onClick={() => setIsFilterDrawerOpen(true)}
            className={`lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
              totalActive > 0
                ? 'border-qtd-500 bg-qtd-600 text-white shadow-xs hover:bg-qtd-700'
                : 'border-border bg-canvas hover:bg-subtle text-fg hover:border-qtd-300'
            }`}
            title={t('catalog.open_filters')}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t('taxonomy.filters')}</span>
            {totalActive > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-qtd-700 text-xs font-mono flex items-center justify-center font-bold">
                {totalActive}
              </span>
            )}
          </button>

          {/* 1. قائمة منسدلة: شارة إتقان */}
          {showTrustSignals() && (<>
          {/* Below md the popovers hang from the toolbar row, a button mid-row would push them off screen */}
          <div className="md:relative" ref={badgeDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsBadgeDropdownOpen((prev) => !prev);
                setIsAccessDropdownOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                selectedBadges.length > 0
                  ? 'border-qtd-500 bg-qtd-50 dark:bg-qtd-950/70 text-qtd-800 dark:text-qtd-200 font-bold shadow-2xs'
                  : 'border-border bg-canvas hover:bg-subtle text-fg hover:border-qtd-300'
              }`}
              title={t('catalog.filter_by_badge')}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-qtd-600" />
              <span>{t('catalog.badge')}</span>
              {selectedBadges.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-qtd-700 text-white text-xs font-mono flex items-center justify-center font-bold">
                  {selectedBadges.length}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 text-fg-subtle transition-transform duration-200 ${
                  isBadgeDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Badge Dropdown Popover */}
            {isBadgeDropdownOpen && (
              <div className="absolute start-0 md:top-full mt-2 w-56 z-50 rounded-2xl border border-border bg-canvas shadow-xl p-2.5 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-border-subtle px-1">
                  <span className="text-sm font-bold text-fg-subtle">{t('catalog.badge_dropdown')}</span>
                  {selectedBadges.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        selectedBadges.forEach((b) => toggleBadge(b));
                      }}
                      className="text-sm text-qtd-700 dark:text-qtd-300 hover:underline cursor-pointer font-medium"
                    >
                      {t('catalog.clear_selection')}
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {BADGE_FILTER_OPTIONS.map((opt) => {
                    const isChecked = selectedBadges.includes(opt.id);
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleBadge(opt.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-sm transition-colors cursor-pointer text-start ${
                          isChecked
                            ? 'bg-qtd-50 dark:bg-qtd-950/60 text-qtd-800 dark:text-qtd-200 font-semibold'
                            : 'hover:bg-subtle text-fg'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className={`w-3.5 h-3.5 ${opt.color}`} />
                          <span>{t(`catalog.badge_${opt.id}`)}</span>
                        </div>
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            isChecked
                              ? 'bg-qtd-600 border-qtd-600 text-white'
                              : 'border-border bg-canvas'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. قائمة منسدلة: مستوى الوصول */}
          <div className="md:relative" ref={accessDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsAccessDropdownOpen((prev) => !prev);
                setIsBadgeDropdownOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                selectedAccess.length > 0
                  ? 'border-qtd-500 bg-qtd-50 dark:bg-qtd-950/70 text-qtd-800 dark:text-qtd-200 font-bold shadow-2xs'
                  : 'border-border bg-canvas hover:bg-subtle text-fg hover:border-qtd-300'
              }`}
              title={t('catalog.filter_by_access')}
            >
              <Unlock className="w-3.5 h-3.5 text-qtd-600" />
              <span>{t('catalog.access')}</span>
              {selectedAccess.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-qtd-700 text-white text-xs font-mono flex items-center justify-center font-bold">
                  {selectedAccess.length}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 text-fg-subtle transition-transform duration-200 ${
                  isAccessDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Access Dropdown Popover */}
            {isAccessDropdownOpen && (
              <div className="absolute start-0 md:top-full mt-2 w-64 z-50 rounded-2xl border border-border bg-canvas shadow-xl p-2.5 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-border-subtle px-1">
                  <span className="text-sm font-bold text-fg-subtle">{t('catalog.access_dropdown')}</span>
                  {selectedAccess.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        selectedAccess.forEach((a) => toggleAccess(a));
                      }}
                      className="text-sm text-qtd-700 dark:text-qtd-300 hover:underline cursor-pointer font-medium"
                    >
                      {t('catalog.clear_selection')}
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {ACCESS_FILTER_OPTIONS.map((opt) => {
                    const isChecked = selectedAccess.includes(opt.id);
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleAccess(opt.id)}
                        className={`w-full flex items-start justify-between p-2 rounded-xl text-sm transition-colors cursor-pointer text-start ${
                          isChecked
                            ? 'bg-qtd-50 dark:bg-qtd-950/60 text-qtd-800 dark:text-qtd-200 font-semibold'
                            : 'hover:bg-subtle text-fg'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <Icon className="w-3.5 h-3.5 text-qtd-600 mt-0.5 shrink-0" />
                          <div>
                            <div className="font-semibold text-fg">{t(`catalog.access_${opt.id}`)}</div>
                            <div className="text-sm text-fg-subtle">{t(`catalog.access_${opt.id}_desc`)}</div>
                          </div>
                        </div>
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isChecked
                              ? 'bg-qtd-600 border-qtd-600 text-white'
                              : 'border-border bg-canvas'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          </>)}

          <div className="relative flex items-center">
            <select
              value={sort}
              onChange={(e) => updateQuery({ sort: e.target.value as SortOption })}
              aria-label={t('catalog.sort_aria')}
              className="appearance-none ps-3 pe-8 py-2 rounded-xl border border-border bg-canvas text-sm font-semibold text-fg hover:border-qtd-300 focus:outline-none focus:border-qtd-500 cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {t(`catalog.sort_${o}`)}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 w-3.5 h-3.5 text-fg-subtle" aria-hidden="true" />
          </div>

          {/* Results Count Tag */}
          <span className="text-xs font-mono text-fg-subtle bg-subtle px-2.5 py-1.5 rounded-xl border border-border-subtle whitespace-nowrap">
            {searchQuery.trim()
              ? t('catalog.results_for', { count: filteredResources.length, query: searchQuery.trim() })
              : t('catalog.approved_count', { count: filteredResources.length })}
          </span>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="-mt-4 mb-6 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip.key} className="max-w-full">
              <button
                type="button"
                onClick={chip.remove}
                aria-label={t('taxonomy.remove_filter', { name: chip.label })}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-qtd-200 dark:border-qtd-800 bg-qtd-50 dark:bg-qtd-950/60 px-3 py-1.5 text-sm text-qtd-800 dark:text-qtd-200 cursor-pointer text-start"
              >
                <span className="min-w-0 break-words">{chip.label}</span>
                <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative">
        {/* Desktop sidebar: the category tree, then the filters */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-36 z-20 max-h-[calc(100vh-10rem)] overflow-y-auto space-y-4">
          {tree}
          {filters}
          <button
            type="button"
            onClick={scrollToTop}
            className="w-full py-1.5 text-sm font-semibold text-fg-subtle hover:text-qtd-700 flex items-center justify-center gap-1 cursor-pointer"
          >
            <ArrowUp className="w-3 h-3" />
            <span>{t('catalog.back_to_top')}</span>
          </button>
        </aside>

        <div className="lg:col-span-9 space-y-10 min-w-0">
          {sections.length === 0 ? (
            <div className="text-center py-20 bg-canvas rounded-3xl border border-dashed border-border p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-subtle flex items-center justify-center mx-auto text-fg-subtle">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-fg">
                {searchQuery.trim() ? t('catalog.no_results_for', { query: searchQuery.trim() }) : t('catalog.no_results')}
              </h3>
              <p className="text-base text-fg-muted max-w-md mx-auto leading-relaxed">
                {t('catalog.no_results_hint')}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-qtd-700 text-white text-sm font-bold hover:bg-qtd-800 transition-colors cursor-pointer mt-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('catalog.reset_all')}</span>
              </button>
            </div>
          ) : (
            sections.map((section) => {
              const isCollapsed = expandedCategories[section.id] === true;

              return (
                <section
                  key={section.id}
                  id={`section-${section.id}`}
                  className="rounded-3xl border border-border bg-canvas shadow-xs overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6 border-b border-border/80 bg-gradient-to-b from-qtd-500/10 to-transparent">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      {section.icon && <section.icon aria-hidden="true" className="w-6 h-6 shrink-0 text-qtd-700 dark:text-qtd-400" />}
                      <h2 className="text-base sm:text-lg font-extrabold text-fg tracking-tight">{section.name}</h2>
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border border-border-subtle bg-subtle text-fg-muted">
                        {t('catalog.resources_count', { count: section.items.length })}
                      </span>
                    </div>
                    {!section.empty && (
                      <button
                        type="button"
                        onClick={() => toggleCategoryExpand(section.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/80 bg-canvas/80 hover:bg-subtle text-sm font-semibold text-fg transition-colors cursor-pointer"
                        title={isCollapsed ? t('catalog.expand_title') : t('catalog.collapse_title')}
                      >
                        <span>{isCollapsed ? t('catalog.expand') : t('catalog.collapse')}</span>
                        {isCollapsed ? (
                          <ChevronDown className="w-3.5 h-3.5 text-fg-subtle" />
                        ) : (
                          <ChevronUp className="w-3.5 h-3.5 text-fg-subtle" />
                        )}
                      </button>
                    )}
                  </div>

                  {section.empty ? (
                    <div className="p-6 text-center space-y-2">
                      <h3 className="text-base font-bold text-fg">{t('taxonomy.empty_title')}</h3>
                      <p className="text-base text-fg-muted max-w-md mx-auto">{t('taxonomy.empty_line')}</p>
                      <Link to="/contact" className="inline-block rounded-xl border border-qtd-500 px-4 py-2 text-sm font-bold text-qtd-700 dark:text-qtd-300 hover:bg-subtle">
                        {t('taxonomy.suggest')}
                      </Link>
                    </div>
                  ) : !isCollapsed && (
                    <div className="p-4 sm:p-6 bg-canvas">
                      <div
                        className={`grid gap-4 sm:gap-5 ${
                          isCompact
                            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                            : 'grid-cols-1 md:grid-cols-2'
                        }`}
                      >
                        {section.items.map((resource: Resource) => (
                          <div key={resource.id} className="min-w-0 transition-all duration-200">
                            <ResourceCard
                              resource={resource}
                              viewMode="grid"
                              isCompact={isCompact}
                              showAppUsages={true}
                              imagesOnly={showImagesOnly(resource, riwayat)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      </div>

      {/* Advanced Filters Drawer (Slide-Over Panel) */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-fade-in"
            onClick={() => setIsFilterDrawerOpen(false)}
            aria-hidden="true"
          />

          <div role="dialog" aria-modal="true" aria-label={t('taxonomy.filters')} className="relative w-full max-w-md bg-canvas border-s border-border shadow-2xl h-full flex flex-col z-10 animate-in slide-in-from-right duration-200 text-start">
            <div className="p-5 border-b border-border flex items-center justify-between bg-subtle/30">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-qtd-600" />
                <h3 className="text-sm font-bold text-fg">{t('taxonomy.filters')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="p-1 rounded-lg text-fg-subtle hover:text-fg hover:bg-subtle cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {tree}
              {filters}
            </div>

            <div className="p-4 border-t border-border bg-subtle/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 text-sm font-semibold text-fg-subtle hover:text-fg hover:underline cursor-pointer"
              >
                {t('catalog.reset')}
              </button>

              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="px-5 py-2 rounded-xl bg-qtd-700 hover:bg-qtd-800 text-white text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                {t('catalog.apply_filters', { count: filteredResources.length })}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Catalog;
