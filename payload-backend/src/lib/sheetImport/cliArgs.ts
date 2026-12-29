import { parseArgs } from 'node:util'

export function parseCliArgs(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      file: { type: 'string' },
      'dry-run': { type: 'boolean' },
      rollback: { type: 'boolean' },
      taxonomy: { type: 'boolean' },
      unpublish: { type: 'boolean' },
    },
  })
  const modes = (['rollback', 'taxonomy', 'unpublish'] as const).filter((mode) => values[mode])
  if (modes.length > 1) throw new Error(`--${modes.join(' and --')} cannot be combined`)
  if (values.taxonomy && !values.file) throw new Error('--taxonomy needs --file <csv>')
  if (values.unpublish && values.file) throw new Error('--unpublish takes no --file: its approved list is committed (src/lib/sheetImport/unpublish.json)')
  // A rollback has no preview mode: silently running it for real would delete data.
  if (values.rollback && values['dry-run']) throw new Error('--rollback cannot be combined with --dry-run (rollback has no dry run)')
  return values
}
