// src/components/resources/ResourceCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Resource } from '@/types';
import { ItqanBadge } from '@/components/ui/ItqanBadge';
import { LicenseBadge } from '@/components/ui/LicenseBadge';
import { AccessBadge } from '@/components/ui/AccessBadge';
import { RatingStars } from '@/components/ui/RatingStars';
import { ArrowLeft, Package, Download, Image as ImageIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { ResourceAppBadges } from '@/components/resources/ResourceAppBadges';
import { getAppsUsingResource } from '@/lib/appEcosystem';
import { localizeResource } from '@/lib/localizeResource';
import { versionLabel } from '@/lib/format';
import { hasLicenseBadge, isOpenAccess } from '@/lib/resourceMapping';
import { subcategoryById, taxonomyName, typeById } from '@/lib/taxonomy';

export interface ResourceCardProps {
  resource: Resource;
  viewMode?: 'grid' | 'list';
  showEnglishTitle?: boolean;
  isCompact?: boolean;
  showAppUsages?: boolean;
  // The riwayah being filtered on is offered here as mushaf images only, with no text.
  imagesOnly?: boolean;
}

interface ResourceCardTitleProps {
  titleAr: string;
  titleDir?: 'rtl' | 'ltr';
  titleEn?: string;
  slug: string;
  showEnglishTitle?: boolean;
  isCompact?: boolean;
}

const ResourceCardTitle: React.FC<ResourceCardTitleProps> = ({
  titleAr,
  titleDir,
  titleEn,
  slug,
  showEnglishTitle,
  isCompact,
}) => {
  const { t } = useTranslation('site');
  const [isTruncated, setIsTruncated] = React.useState(false);
  const titleSpanRef = React.useRef<HTMLSpanElement>(null);

  const checkTruncation = React.useCallback(() => {
    if (titleSpanRef.current) {
      const { scrollWidth, clientWidth } = titleSpanRef.current;
      if (clientWidth > 0) {
        setIsTruncated(scrollWidth > clientWidth);
      } else {
        // Fallback for headless testing environments without layout engine
        setIsTruncated(titleAr.length > 32);
      }
    }
  }, [titleAr]);

  React.useEffect(() => {
    checkTruncation();
    window.addEventListener('resize', checkTruncation);
    return () => window.removeEventListener('resize', checkTruncation);
  }, [checkTruncation]);

  return (
    <div
      className="relative group/title min-w-0"
      onMouseEnter={checkTruncation}
    >
      <Link
        to={`/resources/${slug}`}
        className="block group-hover:text-qtd-700 transition-colors truncate"
        title={isTruncated ? titleAr : undefined}
      >
        <h3
          className={clsx(
            'font-bold text-fg leading-snug flex items-center min-w-0',
            isCompact ? 'text-sm gap-1.5' : 'text-base gap-2'
          )}
        >
          <Package className="w-4 h-4 text-qtd-600 shrink-0" />
          <span ref={titleSpanRef} dir={titleDir} className="truncate">
            {titleAr}
          </span>
        </h3>
        {showEnglishTitle && titleEn && (
          <p className="text-sm font-mono text-fg-subtle mt-0.5 truncate">{titleEn}</p>
        )}
      </Link>

      {/* Quick Floating Tooltip: Only rendered and shown for truncated titles ending with ellipsis */}
      {isTruncated && (
        <div
          role="tooltip"
          className="pointer-events-none opacity-0 invisible group-hover/title:opacity-100 group-hover/title:visible transition-none absolute bottom-full start-0 mb-1.5 z-30 max-w-xs sm:max-w-sm px-2.5 py-1 rounded-lg bg-slate-900/95 dark:bg-slate-800 text-white text-sm font-medium shadow-lg border border-slate-700/60 leading-normal"
        >
          {t('card.title_tooltip', { title: titleAr })}
          <div className="absolute top-full start-4 -mt-px border-4 border-t-slate-900/95 dark:border-t-slate-800 border-x-transparent border-b-transparent" />
        </div>
      )}
    </div>
  );
};

const ImagesOnlyTag: React.FC = () => {
  const { t } = useTranslation('site');
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-0.5 bg-gold-100 text-gold-900 border border-gold-300">
      <ImageIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
      {t('card.images_only')}
    </span>
  );
};

// Type (what it is) and Subcategory (what it is about); nothing for a record that is not classified yet.
const TaxonomyChips: React.FC<{ resource: Resource }> = ({ resource }) => {
  const en = useTranslation('site').i18n.language === 'en';
  const type = resource.taxonomy && typeById(resource.taxonomy.type);
  const sub = resource.taxonomy && subcategoryById(resource.taxonomy.subcategory);
  if (!type || !sub) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mb-2 text-xs">
      <span className="rounded bg-qtd-50 text-qtd-800 px-2 py-0.5">{taxonomyName(type, en)}</span>
      <span className="rounded bg-muted text-fg px-2 py-0.5">{taxonomyName(sub, en)}</span>
    </div>
  );
};

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  viewMode = 'grid',
  showEnglishTitle = false,
  isCompact = false,
  showAppUsages = true,
  imagesOnly = false,
}) => {
  const { t, i18n } = useTranslation('site');
  const loc = localizeResource(resource, i18n.language === 'en' ? 'en' : 'ar');
  const isList = viewMode === 'list';
  const appUsages = showAppUsages
    ? getAppsUsingResource(resource.slug, resource.title_ar)
    : [];

  // Compact Mode (Proposal 1: Clean Identity & Purpose)
  if (isCompact) {
    return (
      <article
        className={clsx(
          'group rounded-xl border border-border bg-canvas p-3.5 sm:p-4 transition-all duration-200 text-start',
          'hover:border-qtd-400 hover:shadow-xs dark:hover:border-qtd-700 flex flex-col justify-between gap-2.5',
          isList && 'sm:flex-row sm:items-center sm:gap-4'
        )}
      >
        <div className="flex-1 min-w-0">
          {imagesOnly && (
            <div className="mb-1.5">
              <ImagesOnlyTag />
            </div>
          )}

          <TaxonomyChips resource={resource} />

          {/* Header: Title */}
          <div className="mb-1.5">
            <ResourceCardTitle
              titleAr={loc.title}
              titleDir={loc.titleDir}
              titleEn={resource.title_en}
              slug={resource.slug}
              showEnglishTitle={false}
              isCompact={true}
            />
          </div>

          {/* Single-line Core Purpose */}
          <p dir={loc.descriptionDir} className="text-sm text-fg-muted line-clamp-1 leading-relaxed">
            {loc.summary}
          </p>

          {/* Compact App Usages */}
          {showAppUsages && appUsages.length > 0 && (
            <div className="mt-2 pt-1.5 border-t border-border-subtle/50">
              <ResourceAppBadges apps={appUsages} maxDisplay={6} showLabel={false} size="sm" />
            </div>
          )}
        </div>

        {/* Minimal Footer: License and Details Link */}
        <div
          className={clsx(
            'flex items-center justify-between text-sm text-fg-subtle pt-2 border-t border-border-subtle/70 mt-1',
            isList && 'sm:pt-0 sm:border-t-0 sm:mt-0 sm:shrink-0 sm:gap-4'
          )}
        >
          {hasLicenseBadge(resource) ? <LicenseBadge licenseId={resource.license_id} spdx={resource.license_spdx} size="sm" /> : <span />}

          <Link
            to={`/resources/${resource.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-sm text-qtd-700 hover:text-qtd-800 transition-colors shrink-0"
          >
            <span>{t('card.details')}</span>
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0 rotate-180 transition-transform group-hover:-translate-x-0.5" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article
      className={clsx(
        'group rounded-xl border border-border bg-canvas p-5 transition-all duration-200 text-start',
        'hover:border-qtd-300 hover:shadow-md dark:hover:border-qtd-800 flex flex-col justify-between',
        isList && 'sm:flex-row sm:items-center sm:gap-6'
      )}
    >
      <div className="flex-1 min-w-0">
        {/* Header: Badges & Version */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <ItqanBadge level={resource.itqan_level} size="sm" />
            {(resource.access_level !== 'open' || isOpenAccess(resource)) && <AccessBadge level={resource.access_level} />}
            {hasLicenseBadge(resource) && <LicenseBadge licenseId={resource.license_id} spdx={resource.license_spdx} />}
            {imagesOnly && <ImagesOnlyTag />}
          </div>

          {resource.latest_version && (
            <span className="text-xs font-mono text-fg-subtle bg-muted px-2 py-0.5 rounded">
              {versionLabel(resource.latest_version)}
            </span>
          )}
        </div>

        <TaxonomyChips resource={resource} />

        {/* Title and Short Description */}
        <ResourceCardTitle
          titleAr={loc.title}
          titleDir={loc.titleDir}
          titleEn={resource.title_en}
          slug={resource.slug}
          showEnglishTitle={showEnglishTitle}
          isCompact={false}
        />

        <p dir={loc.descriptionDir} className="text-sm text-fg-muted mt-2 line-clamp-2 leading-relaxed">
          {loc.summary}
        </p>

        {/* Tech Stack Chips */}
        {resource.tech_stack && resource.tech_stack.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-3">
            {resource.tech_stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="text-xs font-mono text-fg-subtle bg-subtle px-1.5 py-0.5 rounded border border-border-subtle"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Apps using this resource */}
        {showAppUsages && appUsages.length > 0 && (
          <div className="mt-2.5">
            <ResourceAppBadges apps={appUsages} maxDisplay={6} showLabel={false} size="sm" />
          </div>
        )}
      </div>

      {/* Footer Info & Action */}
      <div
        className={clsx(
          'mt-4 pt-3 border-t border-border-subtle flex items-center justify-between text-sm text-fg-subtle',
          isList && 'sm:mt-0 sm:pt-0 sm:border-t-0 sm:flex-col sm:items-end sm:justify-center sm:gap-2 sm:shrink-0'
        )}
      >
        {/* Neither Payload nor the CMS has ratings/downloads: live resources hide them instead of showing zeros. */}
        {resource.source || resource.id.startsWith('payload_') ? (
          <div />
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <RatingStars rating={resource.rating_avg} size={12} />
              <span className="font-semibold text-fg">({resource.rating_avg})</span>
            </div>

            <div className="flex items-center gap-1">
              <Download className="w-3 h-3 text-fg-subtle" />
              <span>{resource.downloads_count.toLocaleString()}</span>
            </div>
          </div>
        )}

        <Link
          to={`/resources/${resource.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-sm text-qtd-700 hover:text-qtd-800 transition-colors"
        >
          <span>{t('card.details')}</span>
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0 rotate-180 transition-transform group-hover:-translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
};
