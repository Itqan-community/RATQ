// src/views/Categories.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CategoryCards } from '@/components/home/CategoryCards';
import { mockRepo } from '@/lib/supabase';
import { UNCLASSIFIED } from '@/lib/taxonomy';

export const Categories: React.FC = () => {
  const { t } = useTranslation('site');
  const unclassified = mockRepo.getResources().filter((r) => !r.taxonomy).length;

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 py-10 w-full text-start">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-fg">{t('categories.c00')}</h1>
        <p className="text-base text-fg-subtle mt-1">{t('categories.c01')}</p>
      </div>

      <CategoryCards withSubcategories />

      {unclassified > 0 && (
        <Link
          to={`/resources?category=${UNCLASSIFIED}`}
          className="mt-4 flex justify-between gap-3 rounded-2xl border border-border bg-canvas p-4 text-sm font-semibold text-fg hover:border-qtd-400"
        >
          <span>{t('taxonomy.unclassified')}</span>
          <span className="font-mono text-fg-subtle">{unclassified}</span>
        </Link>
      )}
    </div>
  );
};
