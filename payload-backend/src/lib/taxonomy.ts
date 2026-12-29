// Lookup over taxonomy.json, the one list of Type, Category and Subcategory names. Stored values are the English names.
import taxonomy from './taxonomy.json'

export const TAXONOMY_FIELDS = ['taxonomy_type', 'taxonomy_category', 'taxonomy_subcategory'] as const
export type TaxonomyValues = Record<(typeof TAXONOMY_FIELDS)[number], string>

// Sheet cells come with curly apostrophes as often as straight ones ("Qira’at").
const plain = (value: string) => value.trim().replace(/[‘’ʼ]/g, "'")
const named = <T extends { en: string }>(list: T[], value: unknown) =>
  typeof value === 'string' ? list.find((entry) => plain(entry.en) === plain(value)) : undefined

export const findType = (value: unknown) => named(taxonomy.types, value)?.en
export const findCategory = (value: unknown) => named(taxonomy.categories, value)
export const findSubcategory = (category: unknown, value: unknown) => named(findCategory(category)?.subcategories ?? [], value)?.en
