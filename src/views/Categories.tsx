// src/views/Categories.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { matchesNode } from '@/lib/catalogQuery';
import { mockRepo } from '@/lib/supabase';
import { CATEGORIES, CATEGORY_ICONS, UNCLASSIFIED, taxonomyName } from '@/lib/taxonomy';

export const Categories: React.FC = () => {
  const { t, i18n } = useTranslation('site');
  const en = i18n.language === 'en';
  const resources = mockRepo.getResources();
  const count = (c: string, s = '') => resources.filter((r) => matchesNode(r, c, s)).length;
  const unclassified = resources.filter((r) => !r.taxonomy).length;

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 py-10 w-full text-start">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-fg">{t('categories.c00')}</h1>
        <p className="text-base text-fg-subtle mt-1">{t('categories.c01')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((c) => {
          const Icon = CATEGORY_ICONS[c.id];
          const to = `/resources?category=${c.id}`;

          return (
            // A container, not one big link: the subcategory links cannot nest inside another link.
            <div
              key={c.id}
              className="min-w-0 p-6 rounded-2xl border border-border bg-canvas hover:border-qtd-400 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <Link to={to} className="block group">
                  <div className="w-10 h-10 rounded-xl bg-qtd-50 dark:bg-qtd-950 flex items-center justify-center text-qtd-700 dark:text-qtd-300 mb-4 group-hover:scale-105 transition-transform">
                    <Icon aria-hidden="true" className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-fg group-hover:text-qtd-700 transition-colors">{taxonomyName(c, en)}</h3>
                </Link>
                <ul className="mt-2 -mx-2">
                  {c.subcategories.map((s) => (
                    <li key={s.id}>
                      <Link
                        to={`/resources?subcategory=${s.id}`}
                        className="flex justify-between gap-3 rounded-lg px-2 py-1.5 text-sm text-fg-muted hover:text-fg hover:bg-subtle"
                      >
                        <span className="min-w-0">{taxonomyName(s, en)}</span>
                        <span className="font-mono text-xs text-fg-subtle">{count(c.id, s.id)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-border-subtle flex items-center justify-between gap-3 text-sm font-semibold text-fg-subtle">
                <span>{t('categories.published_count', { count: count(c.id) })}</span>
                <Link to={to} className="text-qtd-700 flex items-center gap-1 hover:-translate-x-1 transition-transform">
                  <span>{t('categories.c02')}</span>
                  <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5 rtl:rotate-0 rotate-180" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {unclassified > 0 && (
        <Link
          to={`/resources?category=${UNCLASSIFIED}`}
          className="mt-6 flex justify-between gap-3 rounded-2xl border border-border bg-canvas p-4 text-sm font-semibold text-fg hover:border-qtd-400"
        >
          <span>{t('taxonomy.unclassified')}</span>
          <span className="font-mono text-fg-subtle">{unclassified}</span>
        </Link>
      )}
    </div>
  );
};
