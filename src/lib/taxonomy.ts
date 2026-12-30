// Lookup over payload-backend/src/lib/taxonomy.json, shared with the backend and the only list of taxonomy names.
import { Book, Brain, Gamepad2, Languages, Mic, MonitorSmartphone, Wrench, type LucideIcon } from 'lucide-react';
import data from '../../payload-backend/src/lib/taxonomy.json';

export interface TaxonomyName { id: string; en: string; ar: string }
export interface TaxonomyCategory extends TaxonomyName { subcategories: TaxonomyName[] }

export const TYPES: TaxonomyName[] = data.types;
export const CATEGORIES: TaxonomyCategory[] = data.categories; // build order, as approved

// Ids from the JSON. Absent on a resource = not yet classified (listed in its own section, never dropped).
export interface ResourceTaxonomy { type: string; category: string; subcategory: string }
export const UNCLASSIFIED = 'unclassified';

export const taxonomyName = (n: TaxonomyName, en: boolean) => (en ? n.en : n.ar);
export const typeById = (id: string) => TYPES.find((t) => t.id === id);
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const categoryOfSubcategory = (id: string) => CATEGORIES.find((c) => c.subcategories.some((s) => s.id === id));
export const subcategoryById = (id: string) => categoryOfSubcategory(id)?.subcategories.find((s) => s.id === id);

const fold = (v?: string | null) => (v ?? '').replace(/[‘’]/g, "'").trim().toLowerCase();
const byName = (list: TaxonomyName[], v?: string | null) => list.find((x) => fold(x.en) === fold(v));

// Payload stores English names. All three must be known and the subcategory must sit under the category.
export function taxonomyFromNames(type?: string | null, category?: string | null, subcategory?: string | null): ResourceTaxonomy | undefined {
  const t = byName(TYPES, type);
  const c = byName(CATEGORIES, category) as TaxonomyCategory | undefined;
  const s = c && byName(c.subcategories, subcategory);
  return t && c && s ? { type: t.id, category: c.id, subcategory: s.id } : undefined;
}

// [type id, subcategory id]; the category follows from the subcategory.
type FanarRule = [string, string];

// Generated from the approved FANAR_RULES (taxonomy-phase1-pack/build_mapping.py). Key: CMS category, or category:tag.
const FANAR_RULES = new Map<string, FanarRule>([
  // <fanar-rules>
  ['recitation', ['audio', 'audio-recordings']],
  ['font', ['font', 'fonts-typography']],
  ['mushaf', ['media', 'page-images']],
  ['tajweed', ['text', 'tajweed']],
  ['text:tafsir', ['text', 'tafsir']],
  ['text:translation', ['text', 'translations']],
  ['text', ['text', 'tafsir']],
  // </fanar-rules>
]);
// Per-asset overrides win over the category rule. None approved yet.
const FANAR_IDS = new Map<number, FanarRule>();

const warned = new Set<string>();

export function classifyFanar(id: number, category: string, tags: string[] = []): ResourceTaxonomy | undefined {
  const rule = FANAR_IDS.get(id) ?? tags.map((t) => FANAR_RULES.get(`${category}:${t}`)).find(Boolean) ?? FANAR_RULES.get(category);
  if (!rule) {
    if (!warned.has(category)) console.warn(`Unmapped CMS category "${category}" (asset ${id}): listed as not yet classified`);
    warned.add(category);
    return undefined;
  }
  const [type, subcategory] = rule;
  return { type, category: categoryOfSubcategory(subcategory)!.id, subcategory };
}

// Line icons, picked by the owner.
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  // <category-icons>
  mushaf: Book,
  recitation: Mic,
  linguistics: Languages,
  'memorization-revision': Brain,
  'ui-applications': MonitorSmartphone,
  'tools-settings': Wrench,
  gamification: Gamepad2,
  // </category-icons>
};
