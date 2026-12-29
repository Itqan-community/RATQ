import { describe, expect, it } from 'vitest'
import taxonomy from '../lib/taxonomy.json'
import { Resources } from './Resources'

type F = {
  name?: string
  type?: string
  required?: boolean
  access?: { create?: (a: unknown) => boolean; update?: (a: unknown) => boolean }
  validate?: (value: unknown, options: { siblingData: Record<string, unknown> }) => true | string
}
const field = (name: string) => (Resources.fields as F[]).find((f) => f.name === name)!
const check = (name: string, value: unknown, siblingData: Record<string, unknown> = {}) =>
  field(name).validate!(value, { siblingData })

const NAMES = ['taxonomy_type', 'taxonomy_category', 'taxonomy_subcategory']

describe('Resources taxonomy fields', () => {
  it.each(NAMES)('%s is an optional text field', (name) => {
    expect(field(name)).toBeDefined()
    expect(field(name).type).toBe('text')
    expect(field(name).required).toBeFalsy()
  })

  // A publisher editing their own record must not be able to classify it.
  it.each(NAMES)('%s is writable by admins only', (name) => {
    const as = (role: string) => ({ req: { user: { role } } })
    for (const op of ['create', 'update'] as const) {
      expect(field(name).access?.[op]?.(as('admin'))).toBe(true)
      expect(field(name).access?.[op]?.(as('publisher'))).toBe(false)
      expect(field(name).access?.[op]?.({ req: {} })).toBe(false)
    }
  })

  // Every record that exists today has none of the three: empty must stay valid or every edit of it breaks.
  it.each(NAMES)('%s accepts an empty value', (name) => {
    for (const empty of [undefined, null, '']) expect(check(name, empty)).toBe(true)
  })

  it('accepts every Type, Category and Subcategory of the taxonomy under its own parent', () => {
    for (const t of taxonomy.types) expect(check('taxonomy_type', t.en)).toBe(true)
    for (const c of taxonomy.categories) {
      expect(check('taxonomy_category', c.en)).toBe(true)
      for (const s of c.subcategories) expect(check('taxonomy_subcategory', s.en, { taxonomy_category: c.en })).toBe(true)
    }
  })

  // The stored value is the exact English name: the frontend looks it up by it.
  it.each([
    ['taxonomy_type', 'Tafseer'],
    ['taxonomy_type', 'api'],
    ['taxonomy_type', 'صوتيات'],
    ['taxonomy_type', ' API'],
    ['taxonomy_type', 5],
    ['taxonomy_category', 'Tafsir'],
    ['taxonomy_category', 'mushaf'],
  ])('%s rejects %j', (name, value) => expect(check(name, value)).not.toBe(true))

  it('rejects a subcategory of another category, and one with no category', () => {
    expect(check('taxonomy_subcategory', 'Tafsir', { taxonomy_category: 'Recitation' })).not.toBe(true)
    expect(check('taxonomy_subcategory', 'Tafsir', {})).not.toBe(true)
    expect(check('taxonomy_subcategory', 'Tafsir', { taxonomy_category: null })).not.toBe(true)
  })
})
