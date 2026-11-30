import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cleanCell, parseSheet, REQUIRED_COLUMNS, riwayahNames, splitMulti, stripNotes } from './parse'

const fixture = readFileSync(new URL('./__fixtures__/sheet.csv', import.meta.url), 'utf8')

describe('cleanCell', () => {
  it.each(['Not stated', 'Not available', 'Not applicable', 'To be completed', 'Not specified', '  Not stated  '])(
    'turns placeholder %j into null',
    (v) => expect(cleanCell(v)).toBeNull(),
  )

  it('keeps real values trimmed', () => {
    expect(cleanCell('  MIT ')).toBe('MIT')
  })

  it('turns empty into null', () => {
    expect(cleanCell('')).toBeNull()
  })
})

describe('splitMulti', () => {
  it('splits on comma and semicolon and trims', () => {
    expect(splitMulti('Arabic, Urdu; English')).toEqual(['Arabic', 'Urdu', 'English'])
  })

  it('returns [] for placeholders', () => {
    expect(splitMulti('Not stated')).toEqual([])
  })

  it('does not split inside parentheses', () => {
    expect(splitMulti('Turkish (tr, left-to-right), Arabic')).toEqual(['Turkish (tr, left-to-right)', 'Arabic'])
  })
})

// Same cases as src/test/catalogQuery.test.ts: the frontend splits riwayah cells by this rule too.
describe('stripNotes', () => {
  it.each([
    ['حفص عن عاصم (نستعليق)', 'حفص عن عاصم'],
    ['قالون (صور مصحف)', 'قالون'],
    ['Hafs (a) (b)', 'Hafs'],
    ['Hafs (text (Uthmani), in the response)', 'Hafs'],
    ['(صور مصحف)', ''],
    ['Hafs (unclosed', 'Hafs (unclosed'],
    ['Hafs) stray', 'Hafs) stray'],
    ['Hafs)', 'Hafs)'],
    ['Hafs (Asim) text', 'Hafs (Asim) text'],
  ])('stripNotes(%j) is %j', (value, want) => expect(stripNotes(value)).toBe(want))
})

describe('riwayahNames', () => {
  it('splits a multi-riwayah cell and strips each note, keeping commas inside brackets together', () => {
    expect(riwayahNames('حفص، قالون (صور مصحف, نسخة)')).toEqual(['حفص', 'قالون'])
  })

  it('returns [] for empty and placeholder cells, also when a note follows the placeholder', () => {
    for (const v of [null, '', 'غير محدد', 'Not applicable', 'Not applicable (images)']) expect(riwayahNames(v)).toEqual([])
  })
})

describe('parseSheet', () => {
  it.each(['riwayah_images_only_ar', 'riwayah_images_only_en'])('requires the %s column', (column) => {
    const header = REQUIRED_COLUMNS.filter((c) => c !== column).join(',')
    expect(() => parseSheet(`${header}\n`)).toThrow(column)
  })

  it('reads all 246 fixture rows keyed by header', () => {
    const rows = parseSheet(fixture)
    expect(rows).toHaveLength(246)
    expect(rows[0]).toHaveProperty('name_en')
  })

  it('has a unique id per row', () => {
    const ids = parseSheet(fixture).map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('handles quoted commas, doubled quotes and newlines', () => {
    const rows = parseSheet('id,name_en\n1,"a, ""b""\nc"\n2,d\n', ['id', 'name_en'])
    expect(rows).toEqual([
      { id: '1', name_en: 'a, "b"\nc' },
      { id: '2', name_en: 'd' },
    ])
  })

  it('fails fast naming the missing column', () => {
    expect(() => parseSheet('id,name_en\n1,a\n', ['id', 'name_ar'])).toThrow(/name_ar/)
  })
})
