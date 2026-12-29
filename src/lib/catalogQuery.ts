// Catalog URL state and filter semantics, ported from live (?search,type,license xN,publisher xN,sort) so
// bookmarked links keep working. Pure functions only; the Catalog view owns the router wiring.
import { languageList, languageName, normalizeArabic } from './format';
import { pickText, publisherName } from './localizeResource';
import { TYPES, UNCLASSIFIED, categoryById, categoryOfSubcategory, typeById } from './taxonomy';
import type { Bilingual, Resource } from '@/types';

export const SORT_OPTIONS = ['relevance', 'downloads', 'newest', 'oldest', 'name_asc', 'name_desc'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export interface CatalogQuery {
  search: string;
  types: string[];
  licenses: string[];
  publishers: string[];
  domains: string[];
  riwayat: string[];
  languages: string[];
  hasApi: string[];
  // Taxonomy: one tree node (category id or 'unclassified', optionally a subcategory id) and any number of type ids.
  category: string;
  subcategory: string;
  kinds: string[];
  sort: SortOption;
}

// Old section ids (?category=cat_x) still open a list.
const LEGACY_SECTIONS = new Map<string, [string, string][]>([
  ['cat_quran_sources', [['category', 'mushaf']]],
  ['cat_recitations', [['category', 'recitation']]],
  ['cat_tafsir', [['subcategory', 'tafsir']]],
  ['cat_translations', [['subcategory', 'translations']]],
  ['cat_fonts', [['subcategory', 'fonts-typography']]],
  ['cat_datasets', [['kind', 'dataset']]],
  ['cat_dev', [['kind', 'library'], ['kind', 'api'], ['kind', 'tool']]],
]);

function canonicalParams(p: URLSearchParams): URLSearchParams {
  const legacy = LEGACY_SECTIONS.get(p.get('category') ?? '');
  if (!legacy) return p;
  const out = new URLSearchParams(p);
  out.delete('category');
  legacy.forEach(([k, v]) => out.append(k, v));
  return out;
}

export function parseCatalogQuery(raw: URLSearchParams): CatalogQuery {
  const p = canonicalParams(raw);
  const sort = p.get('sort');
  // Unknown values are dropped so a stale link never hides everything; a subcategory decides its category.
  const subcategory = p.get('subcategory') ?? '';
  const parent = categoryOfSubcategory(subcategory);
  const category = p.get('category') ?? '';
  return {
    // ?q is the beta-era alias (home hero search used it); ?search wins when both exist.
    search: p.get('search') ?? p.get('q') ?? '',
    types: p.getAll('type'),
    licenses: p.getAll('license'),
    publishers: p.getAll('publisher'),
    domains: p.getAll('domain'),
    riwayat: p.getAll('riwayah'),
    languages: languageList(p.getAll('language')) ?? [],
    hasApi: p.getAll('has_api'),
    category: parent?.id ?? (categoryById(category) || category === UNCLASSIFIED ? category : ''),
    subcategory: parent ? subcategory : '',
    kinds: p.getAll('kind').filter((k) => typeById(k)),
    sort: SORT_OPTIONS.includes(sort as SortOption) ? (sort as SortOption) : 'relevance',
  };
}

// Returns a copy of `prev` with the patched keys rewritten in live's shape. Any change resets pagination.
export function withQuery(prev: URLSearchParams, patch: Partial<CatalogQuery>): URLSearchParams {
  const p = new URLSearchParams(canonicalParams(prev));
  p.delete('page');
  for (const key of ['category', 'subcategory'] as const) {
    const v = patch[key];
    if (v === undefined) continue;
    p.delete(key);
    if (v) p.set(key, v);
  }
  if (patch.search !== undefined) {
    p.delete('q');
    p.delete('search');
    if (patch.search) p.set('search', patch.search);
  }
  const repeated: [keyof CatalogQuery, string][] = [['types', 'type'], ['licenses', 'license'], ['publishers', 'publisher'],
    ['domains', 'domain'], ['riwayat', 'riwayah'], ['languages', 'language'], ['hasApi', 'has_api'], ['kinds', 'kind'],
  ];
  for (const [field, key] of repeated) {
    const v = patch[field] as string[] | undefined;
    if (!v) continue;
    p.delete(key);
    v.forEach((x) => p.append(key, x));
  }
  if (patch.sort !== undefined) {
    p.delete('sort');
    if (patch.sort !== 'relevance') p.set('sort', patch.sort);
  }
  return p;
}

export function matchesSearch(r: Resource, query: string): boolean {
  const q = normalizeArabic(query.trim());
  if (!q) return true;
  return [r.title_ar, r.title_en, r.summary_ar, r.summary_en, r.description_ar, r.description_en, ...r.tags].some(
    (t) => t && normalizeArabic(t).includes(q),
  );
}

// Undated (CMS) items count as time 0: they sink under 'newest' and lead under 'oldest', no date is invented.
const sortTime = (d?: string) => {
  const t = Date.parse(d ?? '');
  return Number.isNaN(t) ? 0 : t;
};

// Newest first: the day a resource was added, then how recently its source changed (a bulk import puts hundreds on one
// day, where the time of day is only row order), then id so the order never depends on which source answered first.
const byNewest = (a: Resource, b: Resource) =>
  sortTime(b.created_at?.slice(0, 10)) - sortTime(a.created_at?.slice(0, 10)) ||
  sortTime(b.source_last_updated) - sortTime(a.source_last_updated) ||
  String(b.id).localeCompare(String(a.id), 'en', { numeric: true });

export function sortResources(list: Resource[], sort: SortOption): Resource[] {
  const out = [...list];
  switch (sort) {
    case 'downloads': return out.sort((a, b) => b.downloads_count - a.downloads_count);
    case 'newest': return out.sort(byNewest);
    case 'oldest': return out.sort((a, b) => byNewest(b, a));
    case 'name_asc': return out.sort((a, b) => a.title_ar.localeCompare(b.title_ar, 'ar'));
    case 'name_desc': return out.sort((a, b) => b.title_ar.localeCompare(a.title_ar, 'ar'));
    default: return out;
  }
}

export const newestResources = (list: Resource[], n: number) => sortResources(list, 'newest').slice(0, n);

// Live's CC_LICENSE_ROWS (shared/utils/license-filter.ts): `values` are every raw license string the sources store
// for the row; the URL carries raw values, so bookmarks like ?license=CC0 keep working. `id` is the design license id.
export const CC_LICENSE_ROWS = [
  { id: 'cc0', values: ['CC0', 'CC0-1.0', 'CC0 1.0'] },
  { id: 'cc-by', values: ['CC-BY-4.0', 'CC-BY-3.0', 'CC-BY-2.0'] },
  { id: 'cc-by-sa', values: ['CC-BY-SA-4.0', 'CC-BY-SA-3.0', 'CC-BY-SA 4.0'] },
  { id: 'cc-by-nd', values: ['CC-BY-ND-4.0', 'CC-BY-ND-3.0', 'CC-BY-ND'] },
  { id: 'cc-by-nc-sa', values: ['CC-BY-NC-SA-4.0', 'CC-BY-NC-SA-3.0'] },
  { id: 'cc-by-nc-nd', values: ['CC-BY-NC-ND-4.0', 'CC-BY-NC-ND-3.0', 'CC-BY-NC-ND'] },
];

const TRACKED = new Set(CC_LICENSE_ROWS.flatMap((r) => r.values));

export const licenseRowIdFor = (raw: string): string | undefined => CC_LICENSE_ROWS.find((r) => r.values.includes(raw))?.id;

// Catalog link for a design license id: the URL carries every raw value of the row (live's shape).
export function licenseRowHref(id: string): string {
  const values = CC_LICENSE_ROWS.find((r) => r.id === id)?.values ?? [];
  const qs = withQuery(new URLSearchParams(), { licenses: values }).toString();
  return qs ? `/resources?${qs}` : '/resources';
}

// Only the 6 CC rows are filterable; any other license (MIT, Unspecified, Waqf...) is never hidden. Stale or
// hand-edited URL values are ignored rather than hiding everything.
export function matchesLicenseFilter(resourceLicense: string, selected: string[] | undefined): boolean {
  const valid = selected?.filter((v) => TRACKED.has(v));
  if (!valid?.length || !TRACKED.has(resourceLicense)) return true;
  return valid.includes(resourceLicense);
}

export const NO_PUBLISHER_VALUE = '__no_publisher__';

// Live key shape "cms:17": source + id, language independent. Mock-mode demo publishers get "demo:<id>". A Payload doc
// with no owner is attributed to the community publisher for display, but is "no publisher" here exactly as in live.
export function publisherKey(r: Pick<Resource, 'source' | 'publisher_id'>): string | null {
  const m = r.publisher_id.match(/^(cms|payload)_pub_(.+)$/);
  if (m) return `${m[1]}:${m[2]}`;
  return r.source ? null : r.publisher_id ? `demo:${r.publisher_id}` : null;
}

export function matchesPublisherFilter(key: string | null, selected: string[]): boolean {
  if (selected.length === 0) return true;
  return key == null ? selected.includes(NO_PUBLISHER_VALUE) : selected.includes(key);
}

export interface PublisherOption { key: string; name: string }

export function publisherOptions(list: Resource[], en = false): PublisherOption[] {
  const byKey = new Map<string, PublisherOption>();
  for (const r of list) {
    const key = publisherKey(r);
    if (key && r.publisher && !byKey.has(key)) byKey.set(key, { key, name: publisherName(r.publisher, en) || key });
  }
  return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name, en ? 'en' : 'ar'));
}

// Sources-sheet facets. The URL and the match carry the stored value (Arabic first), so a bookmark survives a language
// switch; only the option label follows the UI language.
export interface FacetOption { key: string; label: string; count: number }

const bilingualKey = (b?: Bilingual) => (b?.ar || b?.en ? [(b.ar || b.en)!] : []);
export const domainKeys = (r: Resource) => bilingualKey(r.content_domain);
export const languageKeys = (r: Resource) => r.source_languages ?? [];
export const hasApiKeys = (r: Resource) => (r.has_api ? [r.has_api] : []);

export const matchesFacet = (keys: string[], selected: string[]) => selected.length === 0 || keys.some((k) => selected.includes(k));

function facetOptions(list: Resource[], keysOf: (r: Resource) => string[], labelOf: (r: Resource, key: string) => string, en: boolean): FacetOption[] {
  const byKey = new Map<string, FacetOption>();
  for (const r of list) {
    for (const key of keysOf(r)) {
      const o = byKey.get(key) ?? { key, label: labelOf(r, key), count: 0 };
      o.count += 1;
      byKey.set(key, o);
    }
  }
  return [...byKey.values()].sort((a, b) => a.label.localeCompare(b.label, en ? 'en' : 'ar'));
}

export const domainOptions = (list: Resource[], en: boolean) => facetOptions(list, domainKeys, (r, k) => pickText(r.content_domain, en) ?? k, en);
export const languageOptions = (list: Resource[], en: boolean) => facetOptions(list, languageKeys, (_, k) => languageName(k, en), en);

// Yes/No/Planned only ('iframe' is an embed detail, not something a visitor filters by); label is the translation key suffix.
const HAS_API_FILTER = ['yes', 'no', 'planned'];
export const hasApiOptions = (list: Resource[]) =>
  facetOptions(list, hasApiKeys, (_, k) => k, false)
    .filter((o) => HAS_API_FILTER.includes(o.key))
    .sort((a, b) => HAS_API_FILTER.indexOf(a.key) - HAS_API_FILTER.indexOf(b.key));

// Taxonomy. The tree selects one node; records without taxonomy live under UNCLASSIFIED.
export function matchesNode(r: Resource, category: string, subcategory: string): boolean {
  if (subcategory) return r.taxonomy?.subcategory === subcategory;
  if (category === UNCLASSIFIED) return !r.taxonomy;
  return !category || r.taxonomy?.category === category;
}
export const kindKeys = (r: Resource) => (r.taxonomy ? [r.taxonomy.type] : []);
export function kindOptions(list: Resource[], en: boolean): FacetOption[] {
  const order = TYPES.map((t) => t.id);
  return facetOptions(list, kindKeys, (_, k) => (en ? typeById(k)!.en : typeById(k)!.ar), en)
    .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

// Riwayah: one cell can list several, each with a bracketed note, so a cell is split into one option per riwayah.
// The split and the note stripping repeat the sheet importer's rule (payload-backend/src/lib/sheetImport/parse.ts,
// a separate package that validates cells by it): keep them in step.
function splitList(value: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && (ch === ',' || ch === ';' || ch === '،')) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

export function stripNotes(value: string): string {
  let v = value.trim();
  while (v.endsWith(')')) {
    let depth = 0;
    let i = v.length - 1;
    for (; i >= 0; i--) {
      if (v[i] === ')') depth++;
      else if (v[i] === '(' && --depth === 0) break;
    }
    if (i < 0) break;
    v = v.slice(0, i).trim();
  }
  return v;
}

// The importer's "no data" cells (PLACEHOLDERS in parse.ts), checked again after stripping so that
// "Not applicable (...)" or a hand-entered placeholder never becomes a riwayah.
const NO_RIWAYAH = new Set([
  '', 'not stated', 'not available', 'not applicable', 'to be completed', 'not specified',
  'غير مذكورة', 'غير مذكور', 'غير متوفر', 'غير منطبق', 'يُستكمل', 'غير محدد',
]);
const isRiwayah = (name: string) => !NO_RIWAYAH.has(name.toLowerCase());
const riwayahNames = (value = '') => splitList(value).map(stripNotes).filter(isRiwayah);

// The Arabic name is the key; the English name is the item in the same position, used only when both cells list as many.
function riwayahParts(r: Resource): { key: string; en?: string }[] {
  const items = splitList(r.riwayah?.ar || r.riwayah?.en || '');
  const english = splitList(r.riwayah?.en ?? '');
  const paired = english.length === items.length;
  const byKey = new Map<string, { key: string; en?: string }>();
  items.forEach((item, i) => {
    const key = stripNotes(item);
    if (isRiwayah(key) && !byKey.has(key)) byKey.set(key, { key, en: paired ? stripNotes(english[i]) || undefined : undefined });
  });
  return [...byKey.values()];
}

export const riwayahKeys = (r: Resource) => riwayahParts(r).map((p) => p.key);

export function riwayahOptions(list: Resource[], en: boolean): FacetOption[] {
  const byKey = new Map<string, { count: number; spellings: Map<string, number> }>();
  for (const r of list) {
    for (const part of riwayahParts(r)) {
      const o = byKey.get(part.key) ?? { count: 0, spellings: new Map<string, number>() };
      o.count += 1;
      if (part.en) o.spellings.set(part.en, (o.spellings.get(part.en) ?? 0) + 1);
      byKey.set(part.key, o);
    }
  }
  return [...byKey]
    .map(([key, { count, spellings }]) => {
      // Most common English spelling, ties alphabetical, so the label never depends on catalog order.
      const [common] = [...spellings].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en'));
      return { key, label: (en && common?.[0]) || key, count };
    })
    .sort((a, b) => a.label.localeCompare(b.label, en ? 'en' : 'ar'));
}

// Maps URL values, old whole-cell links included, onto today's options: an exact name, else the only name that starts
// with it at a word boundary. Anything unknown or ambiguous is dropped, so a stale link never hides everything.
export function resolveRiwayat(selected: string[], optionKeys: string[]): string[] {
  const resolved = selected.flatMap(riwayahNames).flatMap((name) => {
    if (optionKeys.includes(name)) return [name];
    const starting = optionKeys.filter((k) => k.startsWith(`${name} `));
    return starting.length === 1 ? starting : [];
  });
  return [...new Set(resolved)];
}

// True when every selected riwayah this resource matches is offered as mushaf images only, with no text.
export function showImagesOnly(r: Resource, selected: string[]): boolean {
  const matched = riwayahKeys(r).filter((k) => selected.includes(k));
  const images = riwayahNames(r.riwayah?.ar ? r.riwayah_images_only?.ar : r.riwayah_images_only?.en);
  return matched.length > 0 && matched.every((k) => images.includes(k));
}
