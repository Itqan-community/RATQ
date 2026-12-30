// src/components/home/NewestResources.tsx
// Hero scroller of the latest additions. A native scroll row: nothing is scaled, so text keeps its size on phones.
import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { newestResources } from '@/lib/catalogQuery';
import { localizeResource } from '@/lib/localizeResource';
import { mockRepo } from '@/lib/supabase';

export const NewestResources: React.FC = () => {
  const { t, i18n } = useTranslation('site');
  const locale = i18n.language === 'en' ? 'en' : 'ar';
  const list = useRef<HTMLUListElement>(null);
  const items = newestResources(mockRepo.getResources(), 8);
  if (items.length === 0) return null;

  // The scrollbar is hidden, so mouse users need buttons. In RTL a forward scroll is negative.
  const scroll = (step: 1 | -1) =>
    list.current?.scrollBy({ left: step * (i18n.dir() === 'rtl' ? -1 : 1) * list.current.clientWidth * 0.8, behavior: 'smooth' });
  const arrow = 'flex h-9 w-9 items-center justify-center rounded-full border border-border bg-canvas text-fg shadow-md hover:border-qtd-400';

  return (
    <div className="max-w-[calc(theme(maxWidth.container)-3rem)] mx-auto mt-10">
      <ul ref={list} aria-label={t('home.latest_title')} className="flex gap-3 overflow-x-auto snap-x text-start [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
      <div className="mt-3 hidden md:flex justify-center gap-3">
        <button type="button" aria-label={t('ui.prev')} onClick={() => scroll(-1)} className={`${arrow}`}>
          <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
        </button>
        <button type="button" aria-label={t('ui.next')} onClick={() => scroll(1)} className={`${arrow}`}>
          <ChevronRight className="h-5 w-5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
