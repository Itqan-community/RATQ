// Imports the quran.tech sources sheet (CSV export) as published resources, or rolls that import back.
//
//   pnpm payload run scripts/import-sheet.ts -- --file sheet.csv --dry-run
//   pnpm payload run scripts/import-sheet.ts -- --file sheet.csv
//   pnpm payload run scripts/import-sheet.ts -- --rollback
//
// Taxonomy only (the three taxonomy_* fields, nothing else) and the approved unpublish list. Both take --dry-run and
// write a changes-*.tsv log in the current directory:
//   pnpm payload run scripts/import-sheet.ts -- --taxonomy --file sheet.csv --dry-run
//   pnpm payload run scripts/import-sheet.ts -- --taxonomy --file sheet.csv
//   pnpm payload run scripts/import-sheet.ts -- --unpublish --dry-run
//   pnpm payload run scripts/import-sheet.ts -- --unpublish
//
// The `--` matters: `payload run` drops flags that come before it.
// A run that prints neither `Written:` nor `Dry run` did nothing: now and then `payload run` exits 0 before the script
// has loaded (`payload migrate` does the same). Run it again.
import { readFileSync, writeFileSync } from 'node:fs'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { parseCliArgs } from '../src/lib/sheetImport/cliArgs'
import { importSheet, rollbackImport } from '../src/lib/sheetImport/importSheet'
import { importTaxonomy, TAXONOMY_COLUMNS, unpublish } from '../src/lib/sheetImport/importTaxonomy'
import { parseSheet } from '../src/lib/sheetImport/parse'
import records from '../src/lib/sheetImport/taxonomyRecords.json'
import approved from '../src/lib/sheetImport/unpublish.json'
import { mapResourceType } from '../src/lib/sheetImport/typeMap'

const values = parseCliArgs(process.argv.slice(2))

const payload = await getPayload({ config })

if (values.rollback) {
  const { deleted, archived } = await rollbackImport(payload)
  console.log(`Rollback: deleted ${deleted}, archived ${archived.length} (still referenced by comments, access requests, reports or API keys; id and old sheet_id below)`)
  if (archived.length) console.log(archived.map((a) => `${a.id}\t${a.sheet_id}`).join('\n'))
} else if (values.taxonomy || values.unpublish) {
  const mode = values.taxonomy ? 'taxonomy' : 'unpublish'
  const dryRun = Boolean(values['dry-run'])
  const logFile = `changes-${mode}${dryRun ? '-dry-run' : ''}-${new Date().toISOString().replace(/[:.]/g, '-')}.tsv`
  const options = {
    dryRun,
    writeLog: (log: string) => {
      writeFileSync(logFile, `${log}\n`, { flag: 'wx' })
      console.log(log)
    },
  }
  const result = values.taxonomy
    ? await importTaxonomy(payload, parseSheet(readFileSync(values.file!, 'utf8'), TAXONOMY_COLUMNS), records, options)
    : await unpublish(payload, approved, options)
  console.log(`${dryRun ? 'Dry run (nothing written)' : 'Written'}: ${mode}, log in ${logFile}`, result)
} else {
  if (!values.file) throw new Error('Pass --file <csv>, or --rollback')
  const rows = parseSheet(readFileSync(values.file, 'utf8'))

  const table: Record<string, { type: string; rows: number }> = {}
  for (const row of rows) {
    const pair = `${row.content_domain_en} | ${row.resource_type_en}`
    table[pair] ??= { type: mapResourceType(row), rows: 0 }
    table[pair].rows++
  }
  console.table(table)

  const result = await importSheet(payload, rows, { dryRun: values['dry-run'] })
  const { changes, ...counts } = result
  // One line per change, in sheet order, so two reports can be filtered on the CHANGE prefix and diffed.
  for (const c of changes) {
    console.log(['CHANGE', c.sheet_id, c.status, c.field, JSON.stringify(c.old), JSON.stringify(c.new)].join('\t'))
  }
  console.log(`${values['dry-run'] ? 'Dry run (nothing written)' : 'Imported'}: ${rows.length} rows, ${changes.length} changes`, counts)
}
