import type { Payload } from 'payload'
import { describe, expect, it } from 'vitest'
import { importTaxonomy, TAXONOMY_COLUMNS, unpublish } from './importTaxonomy'
import { parseSheet, type SheetRow } from './parse'
import records from './taxonomyRecords.json'
import approved from './unpublish.json'
import { findCategory, findSubcategory, findType } from '../taxonomy'

type Doc = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// In-memory stand-in for the Payload local API and db adapter. As strict as the real thing on the two points that
// matter: every call carries the open transaction id, and db.updateOne stamps updatedAt unless it is passed as null.
// payload.update (which always stamps it, and runs hooks), create and delete must never be called.
function makeFake(seed: Doc[], { failUpdateOf }: { failUpdateOf?: number } = {}) {
  let docs: Doc[] = structuredClone(seed)
  let snapshot: Doc[] = []
  let activeTx: string | null = null
  const writes: { id: number; data: Doc }[] = []
  const log: string[] = []
  const inTx = (args: Doc) => {
    if (activeTx === null || args.req?.transactionID !== activeTx) throw new Error('call outside the transaction')
    if (args.collection !== 'resources') throw new Error(`unexpected collection ${args.collection}`)
  }
  const forbidden = (op: string) => async () => {
    throw new Error(`fake: ${op} must not be called`)
  }
  const payload = {
    db: {
      beginTransaction: async () => {
        activeTx = 'tx1'
        snapshot = structuredClone(docs)
        log.push('begin')
        return activeTx
      },
      commitTransaction: async () => {
        activeTx = null
        log.push('commit')
      },
      rollbackTransaction: async () => {
        docs = snapshot
        activeTx = null
        log.push('rollback')
      },
      updateOne: async (args: Doc) => {
        inTx(args)
        if (args.id === failUpdateOf) throw new Error('disk full')
        writes.push({ id: args.id, data: args.data })
        const { updatedAt, ...data } = args.data
        Object.assign(docs.find((d) => d.id === args.id)!, data, updatedAt === null ? {} : { updatedAt: updatedAt ?? 'BUMPED' })
        return null
      },
    },
    find: async (args: Doc) => {
      inTx(args)
      expect(args.pagination).toBe(false)
      return { docs: structuredClone(docs) }
    },
    update: forbidden('update'),
    create: forbidden('create'),
    delete: forbidden('delete'),
  }
  return {
    payload: payload as unknown as Payload,
    writes,
    log,
    get docs() {
      return docs
    },
    bySheet: (id: string) => docs.find((d) => d.sheet_id === id)!,
    bySlug: (slug: string) => docs.find((d) => d.slug === slug)!,
  }
}

let nextId = 1
const doc = (o: Doc = {}): Doc => ({
  id: nextId++,
  sheet_id: null,
  slug: `slug-${nextId}`,
  status: 'published',
  name: 'عنوان',
  type: 'api',
  download_url: 'https://example.org/files.zip',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...o,
})

const row = (id: string, type: string, category: string, subcategory: string): SheetRow => ({
  id,
  taxonomy_type: type,
  taxonomy_category: category,
  taxonomy_subcategory: subcategory,
})
const tafsirApi = (id: string) => row(id, 'API', 'Mushaf', 'Tafsir')
const triple = (d: Doc) => [d.taxonomy_type, d.taxonomy_category, d.taxonomy_subcategory]
const classified = { taxonomy_type: 'Tool', taxonomy_category: 'Mushaf', taxonomy_subcategory: 'Metadata' }

describe('importTaxonomy', () => {
  it.each([
    ['a Tafsir API endpoint', 'API', 'Mushaf', 'Tafsir'],
    ['an Uthmani typeface', 'Font', 'Mushaf', 'Fonts & Typography'],
    ['an ayah timestamp dataset', 'Dataset', 'Recitation', 'Timestamps & Segments'],
    ['an MP3 tafsir lecture', 'Audio', 'Mushaf', 'Tafsir'],
  ])('Rule 1: %s is written as %s / %s / %s', async (_, type, category, subcategory) => {
    const fake = makeFake([doc({ sheet_id: 'a' })])
    await importTaxonomy(fake.payload, [row('a', type, category, subcategory)], {})
    expect(triple(fake.bySheet('a'))).toEqual([type, category, subcategory])
  })

  it('Rule 1: the tafsir lecture cannot go under Recitation', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' })])
    await expect(importTaxonomy(fake.payload, [row('a', 'Audio', 'Recitation', 'Tafsir')], {})).rejects.toThrow(/row a: .*"Tafsir".*"Recitation"/)
    expect(fake.writes).toEqual([])
  })

  it('Rule 2: an API-plus-files row stays one entry of Type API and keeps its download link', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' })])
    await importTaxonomy(fake.payload, [tafsirApi('a')], {})
    expect(fake.docs).toHaveLength(1)
    expect(fake.bySheet('a')).toMatchObject({ taxonomy_type: 'API', download_url: 'https://example.org/files.zip' })
  })

  it.each(["Scripts & Qira'at", 'Scripts & Qira’at', 'Scripts & Qira‘at', '  Scripts & Qiraʼat '])(
    'Rule 3: a transliteration row with %j is stored with the taxonomy spelling',
    async (cell) => {
      const fake = makeFake([doc({ sheet_id: 'a' })])
      await importTaxonomy(fake.payload, [row('a', 'Text', 'Mushaf', cell)], {})
      expect(fake.bySheet('a').taxonomy_subcategory).toBe("Scripts & Qira'at")
    },
  )

  it('Rule 5: writes only the three fields, with updatedAt held, and leaves title, status and links alone', async () => {
    const before = [doc({ sheet_id: 'a', name: 'عنوان معدل يدويا' }), doc({ sheet_id: 'b', status: 'draft' }), doc({ sheet_id: 'c', status: 'archived' })]
    const fake = makeFake(before)
    const result = await importTaxonomy(fake.payload, [tafsirApi('a'), tafsirApi('b'), tafsirApi('c')], {})

    expect(result).toMatchObject({ updated: 3, unchanged: 0 })
    for (const write of fake.writes) {
      expect(Object.keys(write.data).sort()).toEqual(['taxonomy_category', 'taxonomy_subcategory', 'taxonomy_type', 'updatedAt'])
      expect(write.data.updatedAt).toBeNull()
    }
    expect(fake.docs).toEqual(before.map((d) => ({ ...d, taxonomy_type: 'API', taxonomy_category: 'Mushaf', taxonomy_subcategory: 'Tafsir' })))
  })

  it('Rule 5: an unknown value fails naming every bad row, and nothing is written', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' }), doc({ sheet_id: 'b' }), doc({ sheet_id: 'c' })])
    const rows = [tafsirApi('a'), row('b', 'API', 'Mushaf', 'Tafseer'), row('c', 'Apps', 'Mushaf', 'Tafsir')]
    const run = importTaxonomy(fake.payload, rows, {}, { dryRun: true })
    await expect(run).rejects.toThrow(/row b: .*"Tafseer"/)
    await expect(importTaxonomy(fake.payload, rows, {})).rejects.toThrow(/row c: .*"Apps"/)
    expect(fake.writes).toEqual([])
  })

  it.each(['taxonomy_type', 'taxonomy_category', 'taxonomy_subcategory'])('an empty %s cell fails naming the row, nothing written', async (column) => {
    for (const dryRun of [true, false]) {
      const fake = makeFake([doc({ sheet_id: 'a' }), doc({ sheet_id: 'b' })])
      const rows = [tafsirApi('a'), { ...tafsirApi('b'), [column]: '  ' }]
      await expect(importTaxonomy(fake.payload, rows, {}, { dryRun })).rejects.toThrow(new RegExp(`row b: ${column} is empty`))
      expect(fake.writes).toEqual([])
    }
  })

  it('a missing id or a repeated id fails before anything is written', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' })])
    await expect(importTaxonomy(fake.payload, [tafsirApi('  ')], {})).rejects.toThrow(/missing id/)
    await expect(importTaxonomy(fake.payload, [tafsirApi('a'), tafsirApi('a')], {})).rejects.toThrow(/row a: id appears more than once/)
    expect(fake.writes).toEqual([])
  })

  // The sheet is publicly editable and ids go into the tab-separated change log that a restore reads.
  it.each(['x\nCHANGE\trecord\ttanzil', 'x\ty', 'x\ry'])('an id that would break the change log (%j) fails, nothing written', async (id) => {
    const fake = makeFake([doc({ sheet_id: 'a' })])
    await expect(importTaxonomy(fake.payload, [tafsirApi('a'), tafsirApi(id)], {})).rejects.toThrow(/control character/)
    expect(fake.writes).toEqual([])
  })

  it('a sheet id with no record is logged, not created, and is not a failure', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' })])
    let text = ''
    const result = await importTaxonomy(fake.payload, [tafsirApi('a'), tafsirApi('gone')], {}, { writeLog: (t) => (text = t) })
    expect(result).toMatchObject({ updated: 1, missing: 1 })
    expect(text).toContain('MISSING\tsheet\tgone')
    expect(fake.docs).toHaveLength(1)
  })

  it('classifies records that are not in the sheet by slug, and logs a slug this server does not have', async () => {
    const fake = makeFake([doc({ slug: 'tanzil' })])
    let text = ''
    const result = await importTaxonomy(
      fake.payload,
      [],
      {
        tanzil: { taxonomy_type: 'Text', taxonomy_category: 'Mushaf', taxonomy_subcategory: 'Scripts & Qira’at' },
        'prod-only': classified,
      },
      { writeLog: (t) => (text = t) },
    )
    expect(triple(fake.bySlug('tanzil'))).toEqual(['Text', 'Mushaf', "Scripts & Qira'at"])
    expect(result).toMatchObject({ updated: 1, missing: 1 })
    expect(text).toContain('MISSING\trecord\tprod-only')
  })

  // On a server that lacks the hand-made record, a sheet import may have given the same slug to a sheet row.
  it('a slug entry never touches a record that came from the sheet', async () => {
    const fake = makeFake([doc({ slug: 'tanzil', sheet_id: 'a' })])
    let text = ''
    await importTaxonomy(fake.payload, [tafsirApi('a')], { tanzil: classified }, { writeLog: (t) => (text = t) })
    expect(triple(fake.bySlug('tanzil'))).toEqual(['API', 'Mushaf', 'Tafsir'])
    expect(text).toContain('MISSING\trecord\ttanzil')
  })

  it('a bad value in the slug mapping fails naming the slug, nothing written', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' }), doc({ slug: 'tanzil' })])
    const run = importTaxonomy(fake.payload, [tafsirApi('a')], { tanzil: { ...classified, taxonomy_category: 'Recitation' } })
    await expect(run).rejects.toThrow(/record tanzil: .*"Metadata".*"Recitation"/)
    expect(fake.writes).toEqual([])
  })

  it.each([true, false])('dryRun=%s fails, naming it, when a published record would stay unclassified', async (dryRun) => {
    const fake = makeFake([doc({ sheet_id: 'a' }), doc({ slug: 'forgotten' })])
    await expect(importTaxonomy(fake.payload, [tafsirApi('a')], {}, { dryRun })).rejects.toThrow(/1 published record[\s\S]*forgotten/)
    expect(fake.bySheet('a').taxonomy_type).toBeUndefined()
    expect(fake.log).toEqual(['begin', 'rollback'])
  })

  it('a published record holding a stale value counts as unclassified', async () => {
    const fake = makeFake([doc({ slug: 'old', ...classified, taxonomy_subcategory: 'Removed' })])
    await expect(importTaxonomy(fake.payload, [], {})).rejects.toThrow(/old/)
  })

  it('unclassified drafts and already-classified records do not block', async () => {
    const fake = makeFake([doc({ slug: 'draft', status: 'draft' }), doc({ slug: 'by-admin', ...classified })])
    expect(await importTaxonomy(fake.payload, [], {})).toMatchObject({ updated: 0 })
    expect(fake.writes).toEqual([])
  })

  it('a second run changes nothing', async () => {
    const fake = makeFake([doc({ sheet_id: 'a' }), doc({ slug: 'tanzil' })])
    const run = () => importTaxonomy(fake.payload, [tafsirApi('a')], { tanzil: classified })
    await run()
    fake.writes.length = 0
    expect(await run()).toMatchObject({ updated: 0, unchanged: 2 })
    expect(fake.writes).toEqual([])
  })

  it('a dry run reports the changes and writes nothing', async () => {
    const before = [doc({ sheet_id: 'a', status: 'draft' })]
    const fake = makeFake(before)
    let text = ''
    const result = await importTaxonomy(fake.payload, [tafsirApi('a')], {}, { dryRun: true, writeLog: (t) => (text = t) })
    expect(result).toMatchObject({ updated: 1 })
    expect(text).toContain('CHANGE\tsheet\ta\tdraft\ttaxonomy_type\tnull\t"API"')
    expect(fake.log).toEqual(['begin', 'rollback'])
    expect(fake.docs).toEqual(before)
  })

  it.each(['write', 'change log'])('a failing %s rolls everything back', async (what) => {
    const before = [doc({ sheet_id: 'a' }), doc({ sheet_id: 'b' })]
    const fake = makeFake(before, { failUpdateOf: what === 'write' ? before[1].id : undefined })
    const writeLog = () => {
      if (what === 'change log') throw new Error('disk full')
    }
    await expect(importTaxonomy(fake.payload, [tafsirApi('a'), tafsirApi('b')], {}, { writeLog })).rejects.toThrow('disk full')
    expect(fake.log).toEqual(['begin', 'rollback'])
    expect(fake.docs).toEqual(before)
  })

  it('reads a sheet through parseSheet with its own required columns', () => {
    const rows = parseSheet('id,name_en,taxonomy_type,taxonomy_category,taxonomy_subcategory\na,A,API,Mushaf,Tafsir\n', TAXONOMY_COLUMNS)
    expect(rows).toHaveLength(1)
    expect(() => parseSheet('id,taxonomy_type,taxonomy_category\n', TAXONOMY_COLUMNS)).toThrow(/taxonomy_subcategory/)
  })
})

describe('committed mapping of records that are not in the sheet', () => {
  it('has the 22 approved records, each with a valid Type, Category and Subcategory in its stored spelling', () => {
    expect(Object.keys(records)).toHaveLength(22)
    for (const [slug, v] of Object.entries(records)) {
      expect([slug, findType(v.taxonomy_type)]).toEqual([slug, v.taxonomy_type])
      expect([slug, findCategory(v.taxonomy_category)?.en]).toEqual([slug, v.taxonomy_category])
      expect([slug, findSubcategory(v.taxonomy_category, v.taxonomy_subcategory)]).toEqual([slug, v.taxonomy_subcategory])
    }
  })
})

describe('unpublish', () => {
  const list = { sheet: ['a', 'not-here'], record: ['quran-com', 'prod-only'] }
  const seed = () => [doc({ sheet_id: 'a' }), doc({ slug: 'quran-com' }), doc({ sheet_id: 'keep' }), doc({ slug: 'keep-too' })]

  it('Rule 4: sets only the listed entries to draft, keeps updatedAt, deletes nothing', async () => {
    const before = seed()
    const fake = makeFake(before)
    let text = ''
    const result = await unpublish(fake.payload, list, { writeLog: (t) => (text = t) })

    expect(result).toMatchObject({ updated: 2, unchanged: 0, missing: 2 })
    expect(fake.writes.map((w) => w.data)).toEqual([{ status: 'draft', updatedAt: null }, { status: 'draft', updatedAt: null }])
    expect(fake.docs).toEqual([{ ...before[0], status: 'draft' }, { ...before[1], status: 'draft' }, before[2], before[3]])
    expect(text).toContain('CHANGE\tsheet\ta\tpublished\tstatus\t"published"\t"draft"')
    expect(text).toContain('CHANGE\trecord\tquran-com\tpublished\tstatus\t"published"\t"draft"')
    expect(text).toContain('MISSING\tsheet\tnot-here')
    expect(text).toContain('MISSING\trecord\tprod-only')
  })

  it('leaves draft and archived entries as they are and logs their status', async () => {
    const before = [doc({ sheet_id: 'a', status: 'archived' }), doc({ slug: 'quran-com', status: 'draft' })]
    const fake = makeFake(before)
    let text = ''
    const result = await unpublish(fake.payload, list, { writeLog: (t) => (text = t) })
    expect(result).toMatchObject({ updated: 0, unchanged: 2 })
    expect(text).toContain('SKIPPED\tsheet\ta\tarchived')
    expect(text).toContain('SKIPPED\trecord\tquran-com\tdraft')
    expect(fake.docs).toEqual(before)
  })

  it('a dry run writes nothing', async () => {
    const before = seed()
    const fake = makeFake(before)
    expect(await unpublish(fake.payload, list, { dryRun: true })).toMatchObject({ updated: 2 })
    expect(fake.docs).toEqual(before)
    expect(fake.log).toEqual(['begin', 'rollback'])
  })

  it('a slug key never matches a sheet record, and a sheet key never matches a slug', async () => {
    const before = [doc({ slug: 'quran-com', sheet_id: 'x' }), doc({ slug: 'a' })]
    const fake = makeFake(before)
    expect(await unpublish(fake.payload, list)).toMatchObject({ updated: 0, missing: 4 })
    expect(fake.docs).toEqual(before)
  })

  // Scope run decision: the "returned no content" label on amaaken-words is wrong; word-pic is the one that 404s.
  it('the committed approved list is the five approved entries', () => {
    expect(approved).toEqual({
      sheet: ['surahapp-word-pic', 'qf-apps-store', 'qf-labs'],
      record: ['quran-recitation-archive', 'quran-com'],
    })
  })
})
