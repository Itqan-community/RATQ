// quran.tech resource page, phase 2: one page, facts only when the source has them.
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@/i18n/config';
import { ResourceDetails } from '@/views/ResourceDetails';
import { LicenseBadge } from '@/components/ui/LicenseBadge';
import { toDesignResource, type PayloadResourceDoc } from '@/lib/payloadResources';
import { hasLicenseBadge, statedLicense } from '@/lib/resourceMapping';
import { linkButtons } from '@/lib/resourceDetail';
import { formatDate } from '@/lib/format';
import { mockRepo } from '@/lib/supabase';
import { useAuthStore } from '@/store/useAuthStore';

const doc: PayloadResourceDoc = {
  id: 9, name: 'Page Lib', slug: 'page-lib', type: 'library', description: 'd', short_description: 's',
  documentation_url: null, github_url: null, license: 'MIT', itqan_badge: false, status: 'published',
  version: null, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-02-01T00:00:00.000Z', sheet_id: 's9',
};
const NOT_STATED = { license: 'غير مذكور؛ حقوق النص لمؤلفه أو ناشره', license_en: 'Not stated; text rights belong to its author or publisher' };

const renderDoc = (extra: Partial<PayloadResourceDoc> = {}, query = '') => {
  mockRepo.setLiveResources([toDesignResource({ ...doc, ...extra })]);
  return render(
    <MemoryRouter initialEntries={[`/resources/payload-page-lib${query}`]}>
      <Routes>
        <Route path="/resources/:slug" element={<ResourceDetails />} />
      </Routes>
    </MemoryRouter>
  );
};
const card = () => screen.queryByRole('region', { name: 'الرخصة والصيغ' });
const page = () => document.body.textContent ?? '';

beforeEach(() => {
  useAuthStore.setState({ isAuthenticated: false, currentRole: 'guest' });
  vi.stubEnv('NEXT_PUBLIC_PAYLOAD_API_URL', 'http://payload.test/api');
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ docs: [] }), { status: 200 }))));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Rule 1: a fact shows only when the source has it', () => {
  it('ResourceDetails_SourceDate_ShowsLastUpdateRow', () => {
    renderDoc({ source_last_updated: '2026-07-27' });
    expect(screen.getByText('آخر تحديث')).toBeInTheDocument();
    expect(screen.getByText(formatDate('2026-07-27', { locale: 'ar-SA-u-ca-gregory' }))).toBeInTheDocument();
  });

  // Arabic visitors read the source's own Gregorian date (design A), not a browser-dependent Hijri one.
  it('ResourceDetails_SourceDate_ArabicIsGregorian', () => {
    const spy = vi.spyOn(Intl, 'DateTimeFormat');
    renderDoc({ source_last_updated: '2026-07-27' });
    expect(spy).toHaveBeenCalledWith('ar-SA-u-ca-gregory', expect.objectContaining({ timeZone: 'UTC' }));
    spy.mockRestore();
  });

  it.each([null, '', 'soon'])('ResourceDetails_SourceDate_%j_NoRowNoInvalidDate', (source_last_updated) => {
    renderDoc({ source_last_updated });
    expect(screen.queryByText(/آخر تحديث/)).not.toBeInTheDocument();
    expect(page()).not.toContain('Invalid Date');
  });

  it('ResourceDetails_NoCountersPublishDateOrDatabaseDates', () => {
    renderDoc();
    expect(screen.queryByText(/إجمالي التنزيلات|المشاهدات|تاريخ النشر|آخر تحديث|إحصاءات/)).not.toBeInTheDocument();
    expect(page()).not.toContain(formatDate(doc.updatedAt));
    expect(page()).not.toContain(formatDate(doc.createdAt));
  });

  it('ResourceDetails_Riwayah_ShowsWithoutShowMore', () => {
    renderDoc({ riwayah: 'حفص عن عاصم' });
    expect(screen.getByText('حفص عن عاصم')).toBeInTheDocument();
  });

  it('formatDate_DateOnly_SameDayWestOfUtc', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles');
    expect(formatDate('2026-07-27', { locale: 'en-US' })).toBe('Jul 27, 2026');
  });

  it('formatDate_Unparseable_Empty', () => expect(formatDate('soon')).toBe(''));
});

describe('Rule 2: license and formats card', () => {
  it('ResourceDetails_MitLicense_CardShowsMit', () => {
    renderDoc({ license: 'MIT' });
    expect(card()).toHaveTextContent('MIT');
    expect(page()).not.toMatch(/SPDX|MIT \(MIT\)/);
  });

  it.each([
    ['CC-BY-ND-4.0', 'CC BY-ND 4.0'],
    ['CC-BY-NC-ND', 'CC BY-NC-ND'],
    ['Apache-2.0', 'Apache-2.0'],
  ])('ResourceDetails_License_%s_CardReads_%s', (license, shown) => {
    renderDoc({ license });
    expect(card()?.querySelector('p')?.textContent).toBe(shown);
  });

  it('ResourceDetails_UnspecifiedNoFormats_NoCardNoRawCode', () => {
    renderDoc({ license: 'Unspecified' });
    expect(card()).not.toBeInTheDocument();
    expect(page()).not.toMatch(/SPDX|Unspecified|لم يحدد المزوّد الترخيص|لا تتوفر في المنصة/i);
  });

  it('ResourceDetails_UnspecifiedWithFormats_CardShowsFormatsOnly', () => {
    renderDoc({ license: 'Unspecified', data_formats: ['JSON', 'SQLite'] });
    expect(card()).toHaveTextContent('JSON');
    expect(card()).toHaveTextContent('SQLite');
    expect(card()).not.toHaveTextContent(/unspecified/i);
  });

  it('ResourceDetails_NotStatedSentence_HiddenInCardKeptInLicenseSection', () => {
    renderDoc({ ...NOT_STATED, data_formats: ['JSON'] });
    expect(card()).not.toHaveTextContent('غير مذكور');
    expect(screen.getAllByText(NOT_STATED.license)).toHaveLength(1);
  });

  it.each([
    ['غير مذكور صراحةً (جميع الحقوق محفوظة للمجمع)', 'Not explicitly stated (all rights reserved to the Complex)'],
    [NOT_STATED.license, NOT_STATED.license_en],
    ['Unspecified', null],
    [null, null],
  ])('statedLicense_%j_UndefinedInBothLanguages', (license, license_en) => {
    const r = toDesignResource({ ...doc, license, license_en });
    expect(statedLicense(r, false)).toBeUndefined();
    expect(statedLicense(r, true)).toBeUndefined();
  });

  it('statedLicense_NoLicenseOnNonSheetRow_Undefined', () => {
    expect(statedLicense(toDesignResource({ ...doc, license: null, sheet_id: null }), true)).toBeUndefined();
  });

  it('hasLicenseBadge_Unspecified_False', () => {
    expect(hasLicenseBadge(toDesignResource({ ...doc, license: 'Unspecified' }))).toBe(false);
  });

  it('LicenseBadge_SynthesizedId_LabelsWithTheSpdxText', () => {
    render(<LicenseBadge licenseId="spdx-apache" spdx="Apache-2.0" />);
    expect(screen.getByText('Apache-2.0')).toBeInTheDocument();
    expect(page()).not.toContain('SPDX-');
  });
});

describe('Rule 3: one page, no empty sections', () => {
  it('ResourceDetails_NoTabsAndReviewFormOnThePage', () => {
    renderDoc({}, '?tab=license');
    expect(screen.queryByRole('button', { name: /نظرة عامة|الترخيص والمصدر|التقييمات/ })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /التقييمات والمراجعات/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'الترخيص والمصدر' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'تسجيل الدخول' })).toBeInTheDocument();
  });

  it('ResourceDetails_NoApiFields_NoApiSection', () => {
    renderDoc({ data_formats: ['JSON'] });
    expect(screen.queryByRole('heading', { name: 'الوصول والواجهة البرمجية' })).not.toBeInTheDocument();
  });

  it('ResourceDetails_ApiFields_ApiSectionOnThePage', () => {
    renderDoc({ base_url: 'https://api.test/v1' });
    expect(screen.getByRole('heading', { name: 'الوصول والواجهة البرمجية' })).toBeInTheDocument();
  });

  it('ResourceDetails_EmptyDescription_NoDescriptionHeading', () => {
    renderDoc({ description: '' });
    expect(screen.queryByText('الوصف العام والميزات')).not.toBeInTheDocument();
  });
});

describe('Rule 4: links are labelled by what they open', () => {
  const link = (name: string) => screen.queryByRole('link', { name });

  it('ResourceDetails_DownloadOnOpenLicense_Button', () => {
    renderDoc({ download_url: 'https://files.test/a.zip' });
    expect(link('تحميل')?.getAttribute('href')).toBe('https://files.test/a.zip');
  });

  it('ResourceDetails_AllRightsReserved_FileLinkedNowhere', () => {
    renderDoc({ download_url: 'https://files.test/a.zip', license_en: 'All rights reserved' });
    fireEvent.click(screen.queryByRole('button', { name: 'عرض المزيد' }) ?? document.body);
    expect(document.querySelector('a[href="https://files.test/a.zip"]')).toBeNull();
    expect(page()).not.toContain('https://files.test/a.zip');
  });

  it('ResourceDetails_WebsiteSameAsDocs_NoVisitWebsiteBanner', () => {
    renderDoc({ documentation_url: 'https://x.test/docs', website_url: 'https://x.test/docs/' });
    expect(screen.queryByRole('region', { name: 'زيارة الموقع' })).not.toBeInTheDocument();
  });

  it('ResourceDetails_OwnWebsite_KeepsTheBanner', () => {
    renderDoc({ documentation_url: 'https://x.test/docs', website_url: 'https://x.test/' });
    expect(screen.getByRole('region', { name: 'زيارة الموقع' })).toBeInTheDocument();
  });

  it('ResourceDetails_SheetRepository_GetsAButton', () => {
    renderDoc({ repository: 'https://github.com/quran/quran-ios' });
    expect(link('مستودع GitHub')?.getAttribute('href')).toBe('https://github.com/quran/quran-ios');
  });

  it.each([
    ['https://github.com/quran/quran-ios', 'repo_github'],
    ['https://github.com/quran', 'github'],
    ['https://gitlab.com/a/b', 'repo'],
  ])('linkButtons_%s_%s', (repository, label) => {
    expect(linkButtons(toDesignResource({ ...doc, repository }))).toEqual([{ kind: 'repo', href: repository, label }]);
  });

  it('linkButtons_SameUrlTwice_KeepsTheMoreSpecificLabel', () => {
    const r = toDesignResource({ ...doc, repository: 'https://github.com/a/b', documentation_url: 'https://github.com/a/b/', website_url: 'https://www.github.com/a/b' });
    expect(linkButtons(r).map((b) => b.kind)).toEqual(['repo']);
    const d = toDesignResource({ ...doc, documentation_url: 'https://x.test/docs/', website_url: 'https://x.test/docs' });
    expect(linkButtons(d).map((b) => b.kind)).toEqual(['docs']);
  });

  it('ResourceDetails_TwoDifferentRepositories_BothLinked', () => {
    renderDoc({ github_url: 'https://github.com/a/one', repository: 'https://github.com/a/two' });
    const hrefs = screen.getAllByRole('link', { name: 'مستودع GitHub' }).map((l) => l.getAttribute('href'));
    expect(hrefs).toEqual(['https://github.com/a/one', 'https://github.com/a/two']);
  });

  it('linkButtons_NonHttp_Nothing', () => {
    expect(linkButtons(toDesignResource({ ...doc, repository: 'javascript:alert(1)', website_url: 'ftp://x.test' }))).toEqual([]);
  });
});
