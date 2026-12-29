// src/components/home/CategoryCards.tsx
// The seven categories in build order with live counts; /categories also lists their subcategories.
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { matchesNode } from '@/lib/catalogQuery';
import { CATEGORIES, CATEGORY_ICONS, taxonomyName } from '@/lib/taxonomy';
import { mockRepo } from '@/lib/supabase';

export const CategoryCards: React.FC<{ withSubcategories?: boolean }> = ({ withSubcategories }) => {
  const { i18n } = useTranslation('site');
  const en = i18n.language === 'en';
  const resources = mockRepo.getResources();
  const count = (c: string, s = '') => resources.filter((r) => matchesNode(r, c, s)).length;

  return (
    <ul className={withSubcategories ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start' : 'grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'}>
      {CATEGORIES.map((c) => (
        <li key={c.id} className="min-w-0 rounded-2xl border border-border bg-canvas hover:border-qtd-400 transition-colors">
          <Link to={`/resources?category=${c.id}`} className="block h-full p-4 text-start">
            <span aria-hidden="true" className="block text-3xl mb-2">{CATEGORY_ICONS[c.id]}</span>
            <span className="block text-base font-bold text-fg">{taxonomyName(c, en)}</span>
            <span className="block font-mono text-sm text-fg-subtle mt-1">{count(c.id)}</span>
          </Link>
          {withSubcategories && (
            <ul className="border-t border-border-subtle p-2">
              {c.subcategories.map((s) => (
                <li key={s.id}>
                  <Link
                    to={`/resources?subcategory=${s.id}`}
                    className="flex justify-between gap-3 rounded-lg px-2 py-2 text-sm text-fg hover:bg-subtle"
                  >
                    <span className="min-w-0">{taxonomyName(s, en)}</span>
                    <span className="font-mono text-xs text-fg-subtle">{count(c.id, s.id)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
};
