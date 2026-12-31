// Pure helpers for the resource detail page (CTA banner, photos, related, license kind). CMS/Payload text is
// untrusted: every URL that reaches an href/src goes through isHttpUrl.
import { isHttpUrl, isOpenAccess } from './resourceMapping';
import { pickText } from './localizeResource';
import type { License, Resource } from '@/types';

export function siteHost(url?: string | null): string | null {
  if (!url || !isHttpUrl(url)) return null;
  return new URL(url).hostname.replace(/^www\./, '') || null;
}

export type CtaBanner = { kind: 'site'; href: string; host: string } | { kind: 'cms'; href: string };

// Live order: website, else documentation, else (CMS only) the CMS gallery page. A bad website must not shadow good docs.
export function ctaBanner(r: Pick<Resource, 'homepage_url' | 'docs_url' | 'source' | 'source_url'>): CtaBanner | null {
  for (const href of [r.homepage_url, r.docs_url]) {
    const host = siteHost(href);
    if (href && host) return { kind: 'site', href, host };
  }
  if (r.source === 'cms' && r.source_url && isHttpUrl(r.source_url)) return { kind: 'cms', href: r.source_url };
  return null;
}

// Own gallery when present, else the single cover, else the reciter thumbnail; never more than one source.
export function photosFor(r: Pick<Resource, 'preview_images' | 'image_url' | 'audio_thumbnail'>): string[] {
  const own = (r.preview_images ?? []).filter(isHttpUrl);
  if (own.length) return own;
  const single = [r.image_url, r.audio_thumbnail].find((u): u is string => !!u && isHttpUrl(u));
  return single ? [single] : [];
}

// The Download button links the provider's file; without one there is no button (never a tab switch).
export const downloadHref = (r: Resource): string | null =>
  isOpenAccess(r) && r.download_url && isHttpUrl(r.download_url) ? r.download_url : null;

// Anything anyone can open without asking: if there is one, there is no access to request.
export const hasPublicLink = (r: Partial<Pick<Resource, 'repo_url' | 'homepage_url' | 'download_url' | 'docs_url'>>): boolean =>
  [r.repo_url, r.homepage_url, r.download_url, r.docs_url].some((u) => !!u && isHttpUrl(u));

export interface LinkButton { kind: 'docs' | 'repo' | 'website'; href: string; label: 'docs' | 'repo' | 'repo_github' | 'github' | 'website' }

const sameUrl = (u: string) => {
  const { host, pathname, search } = new URL(u);
  return `${host.replace(/^www\./, '')}${pathname.replace(/\/+$/, '').replace(/\.git$/, '')}${search}`;
};

// An org page (github.com/quran) is not a repository.
const repoLabel = (u: string): LinkButton['label'] => {
  if (siteHost(u) !== 'github.com') return 'repo';
  return new URL(u).pathname.split('/').filter(Boolean).length > 1 ? 'repo_github' : 'github';
};

// Header link buttons, one per distinct URL: when two fields share one, repository beats docs beats website.
export function linkButtons(r: Pick<Resource, 'repo_url' | 'repository_url' | 'docs_url' | 'homepage_url'>): LinkButton[] {
  const seen = new Set<string>();
  const take = (kind: LinkButton['kind'], ...urls: (string | undefined)[]): LinkButton[] => {
    const href = urls.find((u): u is string => !!u && isHttpUrl(u));
    if (!href || seen.has(sameUrl(href))) return [];
    seen.add(sameUrl(href));
    return [{ kind, href, label: kind === 'repo' ? repoLabel(href) : kind }];
  };
  const repos = [r.repo_url, r.repository_url].flatMap((u) => take('repo', u));
  const docs = take('docs', r.docs_url);
  return [...docs, ...repos, ...take('website', r.homepage_url)];
}

export interface ApiAccess { baseUrl?: string; apiKeyUrl?: string; playgroundUrl?: string; auth?: string; formats?: string; rateLimits?: string; sample?: string }

// Access & API tab content; null when the resource has no API field (docs alone already has its header button).
export function apiAccess(r: Resource, en: boolean): ApiAccess | null {
  const a = r.api ?? {};
  const url = (u?: string) => (u && isHttpUrl(u) ? u : undefined);
  const out: ApiAccess = {
    baseUrl: url(a.base_url),
    apiKeyUrl: url(a.api_key_url),
    playgroundUrl: url(a.playground_url),
    auth: pickText(a.authentication, en),
    formats: a.data_formats?.length ? a.data_formats.join(', ') : undefined,
    rateLimits: pickText(a.rate_limits, en),
    sample: a.sample_request?.trim() || undefined,
  };
  const kept = Object.fromEntries(Object.entries(out).filter(([, v]) => v)) as ApiAccess;
  // Data formats alone ("Web page") is not API access.
  return Object.keys(kept).some((k) => k !== 'formats') ? kept : null;
}

// The provider's own page for this resource: the CMS asset page, else the website, else the docs.
export const originalUrl = (r: Pick<Resource, 'source_url' | 'homepage_url' | 'docs_url'>): string | null =>
  [r.source_url, r.homepage_url, r.docs_url].find((u): u is string => !!u && isHttpUrl(u)) ?? null;

export const relatedTo = (all: Resource[], current: Resource, max = 4): Resource[] =>
  all.filter((x) => x.id !== current.id && x.resource_type === current.resource_type).slice(0, max);

// licenseFor() invents a neutral entry for licenses the platform has no terms for (MIT, Unspecified...).
export const isSynthesizedLicense = (l?: License): boolean => !!l && l.id.startsWith('spdx-');

// Payload upload URLs can be relative to the API origin; anything that is not http(s) once resolved is dropped.
export function mediaUrl(raw: string | null | undefined, apiBase: string): string | undefined {
  if (!raw) return undefined;
  try {
    const abs = isHttpUrl(raw) ? raw : new URL(raw, new URL(apiBase).origin).href;
    return isHttpUrl(abs) ? abs : undefined;
  } catch {
    return undefined;
  }
}
