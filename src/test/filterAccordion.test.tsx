import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import '@/i18n/config';
import { ResourceFilters } from '@/components/resources/ResourceFilters';

const languages = Array.from({ length: 12 }, (_, i) => ({ key: `l${i}`, label: `Lang ${i}`, count: 1 }));
const riwayat = [{ key: 'hafs', label: 'Hafs', count: 2 }];
const url = {
  query: { category: '', subcategory: '', kinds: [], types: [], licenses: [], publishers: [], domains: [], riwayat: [], languages: ['l3'], hasApi: [] },
  kinds: [], languages, riwayat, domains: [], hasApi: [], publishers: [],
  onChange: () => {},
} as unknown as React.ComponentProps<typeof ResourceFilters>['url'];

const facet = (name: string) => document.querySelector<HTMLDetailsElement>(`details[data-facet="${name}"]`)!;
const labels = (name: string) => [...facet(name).querySelectorAll('label')].map((l) => l.textContent);

describe('ResourceFilters accordion', () => {
  it('every group starts closed and shows how many are picked', () => {
    render(<ResourceFilters url={url} />);
    expect([...document.querySelectorAll('details')].some((d) => d.open)).toBe(false);
    expect(facet('languages').querySelector('summary')!.textContent).toContain('1');
    expect(facet('riwayat').querySelector('summary')!.textContent).not.toMatch(/\d/);
  });

  it('long lists can be searched, short lists have no search box', () => {
    render(<ResourceFilters url={url} />);
    expect(facet('riwayat').querySelector('input[type="search"]')).toBeNull();
    fireEvent.change(facet('languages').querySelector('input[type="search"]')!, { target: { value: 'lang 11' } });
    expect(labels('languages')).toEqual(['Lang 11 (1)']);
  });
});
