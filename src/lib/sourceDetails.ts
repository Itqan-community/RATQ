// Rows of the "technical details" card that come from the sources-sheet import. Pure: the view maps `key` to a
// translated label (detail.src_<key>) and renders an undefined value as the localized "Not stated".
import { languageName } from './format';
import { pickText } from './localizeResource';
import type { Resource } from '@/types';

export interface SourceRow { key: string; value?: string; url?: boolean }

// Technical-details card: these six always show; the rest sit behind "Show more", grouped. Unknown keys go to 'other'.
const ESSENTIAL_KEYS = ['type', 'publisher', 'license', 'languages', 'version', 'verified_on'];
const GROUPS: [TechGroup, string[]][] = [
  ['content', ['domain', 'riwayah', 'smallest_unit', 'query_units', 'numbering']],
  ['api', ['has_api', 'docs', 'base_url', 'api_key_url', 'playground_url', 'authentication', 'data_formats', 'rate_limits']],
  ['links', ['repository', 'download']],
];
export type TechGroup = 'content' | 'api' | 'links' | 'other';

// Drops empty values (no "Not stated" rows), orders the essentials, keeps each group in the order given.
export function groupTechRows<T extends { key: string; value?: unknown }>(rows: T[]) {
  const filled = rows.filter((r) => r.value !== undefined && r.value !== null && r.value !== '' && r.value !== false);
  const essentials = ESSENTIAL_KEYS.flatMap((k) => filled.filter((r) => r.key === k));
  const rest = filled.filter((r) => !ESSENTIAL_KEYS.includes(r.key));
  const groupOf = (key: string): TechGroup => GROUPS.find(([, keys]) => keys.includes(key))?.[0] ?? 'other';
  const groups = (['content', 'api', 'links', 'other'] as TechGroup[])
    .map((group) => ({ group, rows: rest.filter((r) => groupOf(r.key) === group) }))
    .filter((g) => g.rows.length);
  return { essentials, groups };
}

export function sourceRows(r: Resource, en: boolean): SourceRow[] {
  if (!r.sheet_id) return [];
  const a = r.api;
  const hasApi = r.has_api === 'yes' || r.has_api === 'planned' || r.has_api === 'iframe';
  const row = (key: string, value?: string, url?: boolean): SourceRow => ({ key, value, ...(url && { url }) });
  return [
    row('domain', pickText(r.content_domain, en)),
    row('riwayah', pickText(r.riwayah, en)),
    row('languages', r.source_languages?.map((l) => languageName(l, en)).join(en ? ', ' : '، ')),
    row('smallest_unit', pickText(r.smallest_unit, en)),
    row('query_units', pickText(r.query_units, en)),
    row('numbering', pickText(r.numbering_reference, en)),
    row('has_api', r.has_api),
    ...(hasApi
      ? [
          row('docs', r.docs_url, true),
          row('base_url', a?.base_url, true),
          row('api_key_url', a?.api_key_url, true),
          row('playground_url', a?.playground_url, true),
          row('authentication', pickText(a?.authentication, en)),
          row('data_formats', a?.data_formats?.join(', ')),
          row('rate_limits', pickText(a?.rate_limits, en)),
        ]
      : []),
    row('download', r.download_url, true),
    row('repository', r.repository_url, true),
    row('review', pickText(r.scholarly_review, en)),
    row('attribution', pickText(r.attribution, en)),
    row('verified_on', r.verified_on),
    row('source_status', r.source_status),
  ];
}
