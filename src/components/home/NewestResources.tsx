// src/components/home/NewestResources.tsx
// Hero scroller of the latest additions. A native scroll row: nothing is scaled, so text keeps its size on phones.
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { newestResources } from '@/lib/catalogQuery';
import { localizeResource } from '@/lib/localizeResource';
import { mockRepo } from '@/lib/supabase';

export const NewestResources: React.FC = () => {
  const { t, i18n } = useTranslation('site');
  const locale = i18n.language === 'en' ? 'en' : 'ar';
  const items = newestResources(mockRepo.getResources(), 8);
  if (items.length === 0) return null;

  return (
    <ul aria-label={t('home.latest_title')} className="max-w-5xl mx-auto mt-10 flex gap-3 overflow-x-auto snap-x pb-2 text-start">
      {items.map((r) => {
        const { title, titleDir } = localizeResource(r, locale);
        return (
          <li key={r.id} className="w-60 max-w-[80%] shrink-0 snap-start">
            <Link to={`/resources/${r.slug}`} className="block h-full rounded-2xl border border-border bg-canvas p-4 hover:border-qtd-400 transition-colors">
              <span className="text-sm font-semibold text-qtd-700 dark:text-qtd-400">{t('taxonomy.new')}</span>
              <span dir={titleDir} className="mt-1 text-sm font-bold text-fg line-clamp-2">{title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
