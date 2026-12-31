// src/components/resources/ResourceFilters.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCatalogStore } from '@/store/useCatalogStore';
import { Checkbox } from '@/components/ui/Checkbox';
import { Switch } from '@/components/ui/Switch';
import { RESOURCE_TYPES, TECH_STACK_OPTIONS } from '@/lib/constants';
import { DEMO_LICENSES } from '@/lib/mockData';
import { RotateCcw, ChevronDown } from 'lucide-react';
import { getLicenseColorClass } from '@/components/ui/LicenseBadge';
import { FilterHelpTooltip } from './FilterHelpTooltip';
import { showTrustSignals } from '@/lib/mockRoutes';
import { CC_LICENSE_ROWS, NO_PUBLISHER_VALUE, type CatalogQuery, type FacetOption, type PublisherOption } from '@/lib/catalogQuery';

// Catalog page: type/license/publisher live in the URL (live's shape). Without it (design previews) they stay in the store.
export interface CatalogUrlBinding {
  query: CatalogQuery;
  onChange: (patch: Partial<CatalogQuery>) => void;
  publishers: PublisherOption[];
  // Sources-sheet facets, built from the loaded resources; an empty list hides its group.
  domains: FacetOption[];
  riwayat: FacetOption[];
  languages: FacetOption[];
  hasApi: FacetOption[];
  kinds: FacetOption[]; // taxonomy types
}

const toggled = (list: string[], values: string[]) =>
  values.some((v) => list.includes(v)) ? list.filter((v) => !values.includes(v)) : [...list, ...values.filter((v) => !list.includes(v))];

const getLicenseTagInfo = (id: string, nameAr: string, nameEn: string, en: boolean) => {
  const [arabicName, extractedCode] = nameAr.split(' — ');
  const code = extractedCode || id.toUpperCase();
  const colorClass = getLicenseColorClass(id);

  // English: the descriptive part of name_en, e.g. "CC BY 4.0 (Attribution)" -> "Attribution".
  const enName = nameEn.match(/\(([^)]+)\)/)?.[1] ?? nameEn;
  return { arabicName: en ? enName : arabicName, code, colorClass };
};

export interface ResourceFiltersProps {
  hideBadges?: boolean;
  hideAccess?: boolean;
  url?: CatalogUrlBinding;
  className?: string;
}

// A native <details>: closed until clicked, with the number of picked options on its header.
const Section: React.FC<{
  facet?: string;
  title: string;
  count: number;
  help?: React.ComponentProps<typeof FilterHelpTooltip>['topic'];
  children: React.ReactNode;
}> = ({ facet, title, count, help, children }) => (
  <details data-facet={facet} className="group border-t border-border-subtle pt-3">
    <summary className="flex items-center justify-between gap-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-bold text-fg">
      <span className="flex items-center gap-2">
        {title}
        {count > 0 && <span className="rounded-full bg-qtd-700 text-white text-xs px-2">{count}</span>}
      </span>
      <ChevronDown className="w-4 h-4 shrink-0 text-fg-subtle transition-transform group-open:rotate-180" />
    </summary>
    <div className="flex flex-col gap-2 pt-2.5">
      {help && (
        <div className="self-end">
          <FilterHelpTooltip topic={help} />
        </div>
      )}
      {children}
    </div>
  </details>
);

// Long lists get a search box; short ones do not need it.
const SearchList: React.FC<{
  items: { key: string; label: string }[];
  checked: string[];
  onToggle: (key: string) => void;
  placeholder: string;
}> = ({ items, checked, onToggle, placeholder }) => {
  const [find, setFind] = useState('');
  const shown = items.filter((i) => i.label.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <>
      {items.length > 10 && (
        <input
          type="search"
          value={find}
          onChange={(e) => setFind(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-md border border-border bg-canvas px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-subtle"
        />
      )}
      <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pe-1">
        {shown.map((i) => (
          <Checkbox key={i.key} label={i.label} checked={checked.includes(i.key)} onChange={() => onToggle(i.key)} labelClassName="font-normal" />
        ))}
      </div>
    </>
  );
};

export const ResourceFilters: React.FC<ResourceFiltersProps> = ({
  hideBadges = !showTrustSignals(),
  hideAccess = !showTrustSignals(),
  url,
  className = 'lg:w-64',
}) => {
  const { t, i18n } = useTranslation('site');
  const en = i18n.language === 'en';
  const {
    selectedTypes,
    toggleType,
    selectedLicenses,
    toggleLicense,
    selectedAccess,
    toggleAccess,
    selectedBadges,
    toggleBadge,
    selectedTech,
    toggleTech,
    commercialOnly,
    setCommercialOnly,
    resetFilters,
  } = useCatalogStore();

  const rowActive = (row: (typeof CC_LICENSE_ROWS)[number]) =>
    url ? row.values.some((v) => url.query.licenses.includes(v)) : selectedLicenses.includes(row.id);
  const resetAll = () => {
    resetFilters();
    url?.onChange({ category: '', subcategory: '', kinds: [], types: [], licenses: [], publishers: [], domains: [], riwayat: [], languages: [], hasApi: [] });
  };

  const accessOptions = [
    { id: 'open', label: t('filters.access_open') },
    { id: 'request', label: t('filters.access_request') },
    { id: 'institutional', label: t('filters.access_institutional') },
  ];

  const badgeOptions = [
    { id: 'gold', label: t('filters.badge_gold') },
    { id: 'certified', label: t('filters.badge_certified') },
    { id: 'verified', label: t('filters.badge_verified') },
    { id: 'basic', label: t('filters.badge_basic') },
  ];

  const group = (field: 'kinds' | 'languages' | 'riwayat' | 'domains' | 'hasApi', title: string, options: FacetOption[]) =>
    url && options.length > 0 ? (
      <Section facet={field} title={title} count={url.query[field].length}>
        <SearchList
          items={options.map((o) => ({ key: o.key, label: `${field === 'hasApi' ? t(`filters.api_${o.key}`) : o.label} (${o.count})` }))}
          checked={url.query[field]}
          onToggle={(key) => url.onChange({ [field]: toggled(url.query[field], [key]) })}
          placeholder={t('filters.find')}
        />
      </Section>
    ) : null;

  return (
    <aside className={`w-full ${className} shrink-0 text-start flex flex-col gap-3 p-4 rounded-xl border border-border bg-canvas shadow-2xs`}>
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <h3 className="text-sm font-bold text-fg uppercase tracking-wider">{t('filters.title')}</h3>
        <button
          onClick={resetAll}
          className="text-sm text-fg-subtle hover:text-qtd-700 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          <span>{t('filters.reset')}</span>
        </button>
      </div>

      {/* Catalog facets, built from the loaded resources; each shows only when it has options */}
      {group('kinds', t('taxonomy.type'), url?.kinds ?? [])}
      {group('languages', t('filters.language'), url?.languages ?? [])}
      {group('riwayat', t('filters.riwayah'), url?.riwayat ?? [])}

      {/* Itqan Badges */}
      {!hideBadges && (
        <Section title={t('filters.itqan_badge')} count={selectedBadges.length} help="badge">
          <div className="flex flex-col gap-2">
            {badgeOptions.map((opt) => (
              <Checkbox
                key={opt.id}
                label={opt.label}
                checked={selectedBadges.includes(opt.id)}
                onChange={() => toggleBadge(opt.id)}
                labelClassName="font-normal"
              />
            ))}
          </div>
        </Section>
      )}

      {/* Access Level */}
      {!hideAccess && (
        <Section title={t('filters.access_level')} count={selectedAccess.length} help="access">
          <div className="flex flex-col gap-2">
            {accessOptions.map((opt) => (
              <Checkbox
                key={opt.id}
                label={opt.label}
                checked={selectedAccess.includes(opt.id)}
                onChange={() => toggleAccess(opt.id)}
                labelClassName="font-normal"
              />
            ))}
          </div>
        </Section>
      )}

      {/* Resource types: design previews only, the catalog filters on the taxonomy type */}
      {!url && (
        <Section title={t('filters.resource_type')} count={selectedTypes.length} help="type">
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pe-1">
          {RESOURCE_TYPES.map((type) => (
            <Checkbox
              key={type.code}
              label={en ? type.name_en : type.name_ar}
              checked={selectedTypes.includes(type.code)}
              onChange={() => toggleType(type.code)}
              labelClassName="font-normal"
            />
          ))}
        </div>
        </Section>
      )}

      {/* Licenses */}
      <Section title={t('filters.licenses')} count={CC_LICENSE_ROWS.filter(rowActive).length} help="license">
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pe-1">
          {CC_LICENSE_ROWS.map((row) => {
            const lic = DEMO_LICENSES.find((l) => l.id === row.id);
            if (!lic) return null;
            const { arabicName, code, colorClass } = getLicenseTagInfo(lic.id, lic.name_ar, lic.name_en, en);
            return (
              <Checkbox
                key={lic.id}
                label={
                  <div className="flex flex-wrap items-center justify-between gap-1.5 w-full">
                    <span className="leading-snug">{arabicName}</span>
                    <span
                      dir="ltr"
                      className={`text-xs font-mono font-normal px-1.5 py-0.5 rounded-full border shrink-0 ${colorClass}`}
                    >
                      {code}
                    </span>
                  </div>
                }
                checked={rowActive(row)}
                onChange={() => (url ? url.onChange({ licenses: toggled(url.query.licenses, row.values) }) : toggleLicense(row.id))}
                labelClassName="font-normal w-full"
                containerClassName="w-full"
              />
            );
          })}
        </div>
        </Section>

      {/* Publisher (URL-backed catalog only, like live's FilterPanel) */}
      {url && (
        <Section facet="publisher" title={t('filters.publisher')} count={url.query.publishers.length}>
          <SearchList
            items={[{ key: NO_PUBLISHER_VALUE, name: t('filters.no_publisher') }, ...url.publishers].map((p) => ({ key: p.key, label: p.name }))}
            checked={url.query.publishers}
            onToggle={(key) => url.onChange({ publishers: toggled(url.query.publishers, [key]) })}
            placeholder={t('filters.find')}
          />
        </Section>
      )}

      {group('domains', t('filters.domain'), url?.domains ?? [])}
      {group('hasApi', t('filters.has_api'), url?.hasApi ?? [])}

      {/* Tech Stack */}
      <Section title={t('filters.tech')} count={selectedTech.length} help="tech">
        <div className="flex flex-wrap gap-1.5">
          {TECH_STACK_OPTIONS.slice(0, 8).map((tech) => {
            const isSelected = selectedTech.includes(tech);
            return (
              <button
                key={tech}
                onClick={() => toggleTech(tech)}
                className={`text-xs font-mono px-2 py-0.5 rounded-full border transition-colors cursor-pointer font-normal ${
                  isSelected
                    ? 'bg-qtd-700 text-white border-qtd-700'
                    : 'bg-subtle text-fg-muted border-border hover:border-border-strong'
                }`}
              >
                {tech}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Commercial Toggle */}
      <div className="pt-2 border-t border-border-subtle flex items-start justify-between gap-2">
        <Switch
          label={t('filters.commercial')}
          description={t('filters.commercial_desc')}
          checked={commercialOnly}
          onChange={(e) => setCommercialOnly(e.target.checked)}
          labelClassName="font-normal"
        />
        <div className="pt-1">
          <FilterHelpTooltip topic="commercial" />
        </div>
      </div>
    </aside>
  );
};
