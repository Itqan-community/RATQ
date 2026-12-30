// src/components/resources/TaxonomyTree.tsx
// Accordion of the seven categories and their subcategories; one node is selected at a time.
import React from 'react';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { matchesNode } from '@/lib/catalogQuery';
import { CATEGORIES, CATEGORY_ICONS, UNCLASSIFIED, taxonomyName } from '@/lib/taxonomy';
import type { Resource } from '@/types';

export interface TaxonomyTreeProps {
  list: Resource[]; // matching every filter except the tree itself, so the counts say what a click would show
  category: string;
  subcategory: string;
  onSelect: (category: string, subcategory: string) => void;
}

export const TaxonomyTree: React.FC<TaxonomyTreeProps> = ({ list, category, subcategory, onSelect }) => {
  const { t, i18n } = useTranslation('site');
  const en = i18n.language === 'en';
  const count = (c: string, s = '') => list.filter((r) => matchesNode(r, c, s)).length;

  const row = (active: boolean, c: string, s: string, label: string, n: number) => (
    <button
      key={s || c || 'all'}
      type="button"
      aria-current={active || undefined}
      onClick={() => onSelect(c, s)}
      className={clsx(
        'w-full flex items-center gap-2 rounded-lg px-2 py-2 text-start cursor-pointer',
        active ? 'bg-qtd-700 text-white font-bold' : 'text-fg hover:bg-subtle',
      )}
    >
      <span className="flex-1 min-w-0">{label}</span>
      <span className="font-mono text-xs">{n}</span>
    </button>
  );
  const unclassified = count(UNCLASSIFIED);

  return (
    <nav aria-label={t('catalog.sections_toc')} className="rounded-xl border border-border bg-canvas p-2 text-sm">
      {row(!category, '', '', t('taxonomy.all'), list.length)}
      {CATEGORIES.map((c) => {
        const Icon = CATEGORY_ICONS[c.id];
        return (
        <details key={c.id} open={category === c.id || undefined}>
          <summary className="flex items-center gap-2 rounded-lg px-2 py-2 cursor-pointer hover:bg-subtle">
            <Icon aria-hidden="true" className="w-4 h-4 shrink-0 text-qtd-700 dark:text-qtd-400" />
            <span className={clsx('flex-1 min-w-0', category === c.id && 'font-bold')}>{taxonomyName(c, en)}</span>
            <span className="font-mono text-xs text-fg-subtle">{count(c.id)}</span>
          </summary>
          <div className="ps-6">
            {row(category === c.id && !subcategory, c.id, '', t('taxonomy.all'), count(c.id))}
            {c.subcategories.map((s) => row(subcategory === s.id, c.id, s.id, taxonomyName(s, en), count(c.id, s.id)))}
          </div>
        </details>
        );
      })}
      {unclassified > 0 && row(category === UNCLASSIFIED, UNCLASSIFIED, '', t('taxonomy.unclassified'), unclassified)}
    </nav>
  );
};
