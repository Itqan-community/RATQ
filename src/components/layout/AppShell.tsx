// src/components/layout/AppShell.tsx
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { CommandPalette } from './CommandPalette';
import { ApiDownGate } from './ApiDownGate';
import { PageErrorBoundary } from './ErrorBoundary';
import { SampleDataBanner } from '@/components/ui/SampleDataBanner';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { t } = useTranslation('site');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // The header button advertises ⌘K, so the shortcut lives here where the open state does.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const location = useLocation();
  const isStandalone = location.pathname.startsWith('/ux-study');

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-fg transition-colors">
      {/* Skip to Content Accessibility Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-qtd-700 focus:text-white focus:rounded-md focus:shadow-lg focus:outline-none"
      >
        {t('header.skip_to_content')}
      </a>

      {!isStandalone && (
        <SiteHeader onOpenCommandPalette={() => setCommandPaletteOpen(true)} />
      )}

      <main id="main-content" className="flex-1 w-full flex flex-col">
        <SampleDataBanner />
        <PageErrorBoundary>
          <ApiDownGate>{children}</ApiDownGate>
        </PageErrorBoundary>
      </main>

      {!isStandalone && <SiteFooter />}

      {!isStandalone && (
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
        />
      )}
    </div>
  );
};
