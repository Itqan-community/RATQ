import { describe, expect, it } from 'vitest'
import { parseCliArgs } from './cliArgs'

describe('parseCliArgs', () => {
  it('parseCliArgs_RollbackWithDryRun_Throws', () => {
    expect(() => parseCliArgs(['--rollback', '--dry-run'])).toThrow(/--rollback.*--dry-run/)
  })

  it('parseCliArgs_RollbackAlone_Parses', () => {
    expect(parseCliArgs(['--rollback']).rollback).toBe(true)
  })

  it('parseCliArgs_FileWithDryRun_Parses', () => {
    expect(parseCliArgs(['--file', 'a.csv', '--dry-run'])).toMatchObject({ file: 'a.csv', 'dry-run': true })
  })

  it('parseCliArgs_TaxonomyWithFileAndDryRun_Parses', () => {
    expect(parseCliArgs(['--taxonomy', '--file', 'a.csv', '--dry-run'])).toMatchObject({ taxonomy: true, file: 'a.csv' })
  })

  it('parseCliArgs_UnpublishWithDryRun_Parses', () => {
    expect(parseCliArgs(['--unpublish', '--dry-run'])).toMatchObject({ unpublish: true, 'dry-run': true })
  })

  it.each([
    [['--taxonomy', '--rollback']],
    [['--unpublish', '--rollback']],
    [['--taxonomy', '--unpublish', '--file', 'a.csv']],
  ])('parseCliArgs_TwoModes_Throws %j', (args) => {
    expect(() => parseCliArgs(args)).toThrow(/cannot be combined/)
  })

  it('parseCliArgs_TaxonomyWithoutFile_Throws', () => {
    expect(() => parseCliArgs(['--taxonomy', '--dry-run'])).toThrow(/--taxonomy needs --file/)
  })

  // The approved list is committed; a --file here would suggest a different list is being used.
  it('parseCliArgs_UnpublishWithFile_Throws', () => {
    expect(() => parseCliArgs(['--unpublish', '--file', 'a.csv'])).toThrow(/--unpublish takes no --file/)
  })
})
