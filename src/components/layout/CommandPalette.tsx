// src/components/layout/CommandPalette.tsx
import React, { useState, useEffect, useRef } from 'react';
import { isHiddenRoute } from '@/lib/mockRoutes';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, X, Layers, BookOpen, Shield, Code2, ArrowLeft } from 'lucide-react';
import { mockRepo } from '@/lib/supabase';
import { localizeResource } from '@/lib/localizeResource';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation('site');
  const locale = i18n.language === 'en' ? 'en' : 'ar';
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => setActive(0), [query, isOpen]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredResources = mockRepo.getResources().filter(
    (r) =>
      r.title_ar.includes(query) ||
      (r.title_en && r.title_en.toLowerCase().includes(query.toLowerCase())) ||
      r.tags.some((t) => t.includes(query))
  ).slice(0, 5);

  const quickLinks = [
    { label: t('palette.catalog'), path: '/resources', icon: BookOpen },
    { label: t('palette.publishers'), path: '/publishers', icon: Layers },
    { label: t('palette.standard'), path: '/standards', icon: Shield },
    { label: t('palette.developer'), path: '/app', icon: Code2 },
  ].filter((l) => !isHiddenRoute(l.path));

  // One list for the keyboard: resources first, then quick links, in the order they are drawn.
  const paths = [...filteredResources.map((r) => `/resources/${r.slug}`), ...quickLinks.map((l) => l.path)];
  const go = (path: string) => {
    navigate(path);
    onClose();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || paths.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + paths.length) % paths.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(paths[active]);
    }
  };
  const option = (i: number) => ({
    role: 'option',
    'aria-selected': i === active,
    onMouseMove: () => setActive(i),
    onClick: () => go(paths[i]),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-xl rounded-xl border border-border bg-canvas shadow-2xl overflow-hidden z-10 text-start animate-in fade-in-0 zoom-in-95 duration-100">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-subtle">
          <Search className="w-5 h-5 text-fg-subtle shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t('palette.placeholder')}
            autoFocus
            className="w-full bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-fg-subtle hover:text-fg">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results List */}
        <div ref={listRef} role="listbox" className="max-h-96 overflow-y-auto p-2">
          {filteredResources.length > 0 && (
            <div className="mb-3">
              <span className="text-sm font-bold text-fg-subtle px-3 py-1 block uppercase">
                {t('palette.resources')}
              </span>
              {filteredResources.map((res, i) => {
                const loc = localizeResource(res, locale);
                return (
                <button
                  key={res.id}
                  {...option(i)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg aria-selected:bg-muted aria-selected:ring-2 aria-selected:ring-inset aria-selected:ring-qtd-600 transition-colors text-start cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-qtd-600 shrink-0" />
                    <div>
                      <p dir={loc.titleDir} className="font-bold text-fg">{loc.title}</p>
                      <p dir={loc.descriptionDir} className="text-base text-fg-subtle">{loc.summary.slice(0, 50)}...</p>
                    </div>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-fg-subtle rtl:rotate-0 rotate-180" />
                </button>
                );
              })}
            </div>
          )}

          <div>
            <span className="text-sm font-bold text-fg-subtle px-3 py-1 block uppercase">
              {t('palette.quick_links')}
            </span>
            {quickLinks.map((link, i) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.path}
                  {...option(filteredResources.length + i)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-fg rounded-lg aria-selected:bg-muted aria-selected:ring-2 aria-selected:ring-inset aria-selected:ring-qtd-600 transition-colors text-start cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-fg-subtle shrink-0" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 border-t border-border-subtle bg-muted/40 flex items-center justify-between text-sm text-fg-subtle">
          <span>{t('palette.nav_hint')}</span>
          <span>{t('palette.esc')}</span>
        </div>
      </div>
    </div>
  );
};
