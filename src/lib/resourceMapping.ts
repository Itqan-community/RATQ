// Mapping helpers shared by the Payload and CMS resource clients.
import { DEMO_LICENSES } from './mockData';
import { licenseRowIdFor } from './catalogQuery';
import type { License, Resource } from '@/types';

export const UNSPECIFIED_LICENSE = 'Unspecified';

// A short token such as MIT or CC-BY-4.0; anything longer or with spaces is free text from the sources sheet.
export const isLicenseId = (v?: string | null): v is string => !!v && v.length <= 40 && /^[A-Za-z0-9.+-]+$/.test(v);

// Free-text and missing licenses have no id to show as a pill.
export const hasLicenseBadge = (r: Resource): boolean => r.license_id !== licenseFor().id;

// "Open access" is only claimed when the license does not say all rights are reserved (the sheet's wording for no stated license).
export const isOpenAccess = (r: Resource): boolean => r.access_level === 'open' && !/all rights reserved/i.test(r.license_en ?? '');

// License text for the detail row. Undefined on a sheet row = nothing stated (the view shows "Not stated").
export const licenseLabel = (r: Resource, en: boolean): string | undefined =>
  (en && r.license_en) || r.license_spdx || r.license_custom_text || r.license_en || (r.sheet_id ? undefined : r.license?.name_en);

// The sources' ways of saying there is no license to name.
const UNSTATED = /^\s*(unspecified\s*$|not stated|not explicitly stated|غير مذكور)/i;

// License name for the license card. Undefined when the source states none.
export const statedLicense = (r: Resource, en: boolean): string | undefined => {
  const label = licenseLabel(r, en);
  return label && ![label, r.license_custom_text, r.license_en].some((v) => UNSTATED.test(v ?? ''))
    // Creative Commons ids read the way people write them: "CC-BY-ND-4.0" -> "CC BY-ND 4.0".
    ? label.replace(/^CC-(?=BY)/, 'CC ').replace(/^(CC BY[A-Z-]*)-(?=\d)/, '$1 ')
    : undefined;
};

// "CC-BY-NC-ND-4.0" -> "cc-by-nc-nd" (design license ids). Unknown licenses (MIT, Apache...) get a
// neutral synthesized entry so the UI never claims CC terms the resource doesn't have.
export function licenseFor(value?: string | null): License {
  const raw = value?.trim() || UNSPECIFIED_LICENSE; // imported sheet rows can have no license
  const id = licenseRowIdFor(raw) ?? raw.toLowerCase().replace(/-\d+(\.\d+)*$/, '');
  return (
    DEMO_LICENSES.find((l) => l.id === id) ?? {
      id: `spdx-${id}`,
      name_ar: raw,
      name_en: raw,
      url: '',
      allows_commercial: false,
      requires_attribution: false,
      requires_share_alike: false,
      allows_modification: false,
      is_osi_approved: false,
    }
  );
}

// Only http(s) links may reach an href/src: the backends validate few URL fields and the API can be called directly.
export function isHttpUrl(v: string): boolean {
  try {
    const p = new URL(v).protocol;
    return p === 'http:' || p === 'https:';
  } catch {
    return false;
  }
}
export const safeUrl = (v?: string | null): string | undefined => (v && isHttpUrl(v) ? v : undefined);

// ponytail: Arabic-script presence, same heuristic class as live's detectLanguage; upgrade if mixed-script text matters.
export const detectLang = (text: string): 'ar' | 'en' => (/[؀-ۿ]/.test(text) ? 'ar' : 'en');
