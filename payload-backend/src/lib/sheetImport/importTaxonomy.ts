// Writes the three taxonomy fields, and unpublishes the approved entries. Unlike importSheet this touches nothing else:
// no prepare(), no create, no full import.
import type { Payload, PayloadRequest } from 'payload'
import type { Resource } from '../../payload-types'
import { findCategory, findSubcategory, findType, TAXONOMY_FIELDS, type TaxonomyValues } from '../taxonomy'
import { inTransaction } from './importSheet'
import type { SheetRow } from './parse'

export const TAXONOMY_COLUMNS = ['id', ...TAXONOMY_FIELDS]

type Source = 'sheet' | 'record'
export type TaxonomyOptions = {
  dryRun?: boolean
  // Called inside the transaction, so a change log that cannot be written means nothing is written.
  writeLog?: (log: string) => void
}
export type TaxonomyResult = { updated: number; unchanged: number; missing: number }

// The stored spelling of a row's three values, or a message for each one that is not acceptable.
function resolve(values: Partial<Record<keyof TaxonomyValues, string | null>>): { values?: TaxonomyValues; errors: string[] } {
  const empty = TAXONOMY_FIELDS.filter((f) => !values[f]?.trim())
  if (empty.length) return { errors: empty.map((f) => `${f} is empty`) }
  const { taxonomy_type: type, taxonomy_category: cat, taxonomy_subcategory: sub } = values as TaxonomyValues
  const taxonomy_type = findType(type)
  const taxonomy_category = findCategory(cat)?.en
  const taxonomy_subcategory = findSubcategory(cat, sub)
  const errors = [
    !taxonomy_type && `unknown taxonomy_type "${type}"`,
    !taxonomy_category && `unknown taxonomy_category "${cat}"`,
    taxonomy_category && !taxonomy_subcategory && `taxonomy_subcategory "${sub}" is not under "${taxonomy_category}"`,
  ].filter((e): e is string => Boolean(e))
  return errors.length
    ? { errors }
    : { values: { taxonomy_type: taxonomy_type!, taxonomy_category: taxonomy_category!, taxonomy_subcategory: taxonomy_subcategory! }, errors }
}

// A slug only ever means a record that did not come from the sheet: on a server without the hand-made record, a sheet
// import may have given the same slug to a sheet row.
const indexRecords = (docs: Resource[]) => ({
  sheet: new Map(docs.filter((d) => d.sheet_id).map((d) => [d.sheet_id!, d])),
  record: new Map(docs.filter((d) => !d.sheet_id).map((d) => [d.slug, d])),
})

async function allResources(payload: Payload, req: Partial<PayloadRequest>) {
  const { docs } = await payload.find({ collection: 'resources', pagination: false, depth: 0, req })
  return docs
}

// The adapter write, not payload.update: that runs hooks and always moves updatedAt, which the public API exposes.
// updatedAt: null is how the adapter is told to leave the column alone (left out, it is set to now).
async function write(payload: Payload, req: Partial<PayloadRequest>, id: number, data: Partial<Resource>) {
  await payload.db.updateOne({ collection: 'resources', id, data: { ...data, updatedAt: null }, req, returning: false })
}

const change = (source: Source, key: string, status: string, field: string, old: unknown, value: unknown) =>
  ['CHANGE', source, key, status, field, JSON.stringify(old), JSON.stringify(value)].join('\t')

export async function importTaxonomy(
  payload: Payload,
  rows: SheetRow[],
  records: Record<string, TaxonomyValues>,
  { dryRun = false, writeLog }: TaxonomyOptions = {},
): Promise<TaxonomyResult> {
  // Every value is checked before anything is written: the sheet is publicly editable.
  const planned: { source: Source; key: string; values: TaxonomyValues }[] = []
  const errors: string[] = []
  const add = (source: Source, key: string, label: string, raw: Record<string, string>) => {
    const { values, errors: found } = resolve(raw)
    errors.push(...found.map((e) => `${label}: ${e}`))
    if (values) planned.push({ source, key, values })
  }
  const ids = new Set<string>()
  for (const row of rows) {
    const id = row.id.trim()
    if (!id) errors.push('Sheet row (no id): missing id')
    // Ids go into the tab-separated change log, and the sheet is publicly editable.
    else if (/\p{Cc}/u.test(id)) errors.push(`Sheet row ${JSON.stringify(id)}: id holds a control character`)
    else if (ids.has(id)) errors.push(`Sheet row ${id}: id appears more than once`)
    else add('sheet', id, `Sheet row ${id}`, row)
    ids.add(id)
  }
  for (const [slug, values] of Object.entries(records)) add('record', slug, `Mapping record ${slug}`, values)
  if (errors.length) throw new Error(`Nothing written.\n${errors.join('\n')}`)

  // A dry run does every write for real and then rolls the transaction back.
  return inTransaction(payload, !dryRun, async (req) => {
    const result: TaxonomyResult = { updated: 0, unchanged: 0, missing: 0 }
    const lines: string[] = []
    const docs = await allResources(payload, req)
    const index = indexRecords(docs)
    const after = new Map<number, Partial<Resource>>()

    for (const { source, key, values } of planned) {
      const current = index[source].get(key)
      if (!current) {
        lines.push(['MISSING', source, key].join('\t'))
        result.missing++
        continue
      }
      after.set(current.id, values)
      const changed = TAXONOMY_FIELDS.filter((f) => current[f] !== values[f])
      if (!changed.length) {
        result.unchanged++
        continue
      }
      for (const f of changed) lines.push(change(source, key, current.status, f, current[f] ?? null, values[f]))
      await write(payload, req, current.id, Object.fromEntries(changed.map((f) => [f, values[f]])))
      result.updated++
    }

    const unclassified = docs.filter((d) => d.status === 'published' && !resolve({ ...d, ...after.get(d.id) }).values)
    if (unclassified.length) {
      throw new Error(
        `Nothing written. ${unclassified.length} published record(s) would stay unclassified:\n${unclassified.map((d) => `${d.sheet_id ?? '(no sheet id)'}\t${d.slug}`).join('\n')}`,
      )
    }
    writeLog?.(lines.join('\n'))
    return result
  })
}

// Sets the approved entries to draft. Nothing is ever deleted, and an entry that is not published keeps its status.
export async function unpublish(
  payload: Payload,
  list: Record<Source, string[]>,
  { dryRun = false, writeLog }: TaxonomyOptions = {},
): Promise<TaxonomyResult> {
  return inTransaction(payload, !dryRun, async (req) => {
    const result: TaxonomyResult = { updated: 0, unchanged: 0, missing: 0 }
    const lines: string[] = []
    const index = indexRecords(await allResources(payload, req))
    for (const source of ['sheet', 'record'] as const) {
      for (const key of list[source]) {
        const current = index[source].get(key)
        if (!current) {
          lines.push(['MISSING', source, key].join('\t'))
          result.missing++
        } else if (current.status !== 'published') {
          lines.push(['SKIPPED', source, key, current.status].join('\t'))
          result.unchanged++
        } else {
          lines.push(change(source, key, current.status, 'status', current.status, 'draft'))
          await write(payload, req, current.id, { status: 'draft' })
          result.updated++
        }
      }
    }
    writeLog?.(lines.join('\n'))
    return result
  })
}
