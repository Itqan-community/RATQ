// src/views/About.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Compass, Layers, KeyRound, MessagesSquare, Code2 } from 'lucide-react';
import { DotField } from '@/components/ui/DotField/DotField';
import { useThemeStore } from '@/store/useThemeStore';
import { trustCopy } from '@/lib/mockRoutes';

export const About: React.FC = () => {
  const { t } = useTranslation('site');
  const { palette } = useThemeStore();

  const dotColors = {
    gold: {
      from: 'rgba(190, 165, 110, 0.45)',
      to: 'rgba(148, 110, 55, 0.22)',
    },
    default: {
      from: 'rgba(52, 211, 153, 0.40)',
      to: 'rgba(5, 150, 105, 0.20)',
    },
    olive: {
      from: 'rgba(168, 184, 104, 0.42)',
      to: 'rgba(107, 124, 51, 0.22)',
    },
    navy: {
      from: 'rgba(84, 137, 191, 0.45)',
      to: 'rgba(29, 79, 133, 0.22)',
    },
  }[palette] || {
    from: 'rgba(190, 165, 110, 0.45)',
    to: 'rgba(148, 110, 55, 0.22)',
  };

  return (
    <div className="w-full text-start">
      {/* Top Section - Contained in max-w-4xl */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-12 w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-qtd-700 uppercase tracking-wider block mb-2">
            {t('about.a00')}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-fg leading-snug">
            {t('about.a01')}
          </h1>
          <p className="text-xs sm:text-sm text-fg-muted mt-3 max-w-2xl mx-auto leading-relaxed">
            {t('about.a02')}
          </p>
        </div>

        <div className="flex flex-col gap-10 text-xs sm:text-sm text-fg leading-relaxed">
          {/* Mission & Vision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-border bg-canvas">
              <div className="w-10 h-10 rounded-xl bg-qtd-50 dark:bg-qtd-950 text-qtd-700 dark:text-qtd-300 flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-fg mb-2">{t('about.a03')}</h2>
              <p className="text-fg-muted leading-relaxed">
                {t('about.a04')}
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-canvas">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-fg mb-2">{t('about.a05')}</h2>
              <p className="text-fg-muted leading-relaxed">
                {t('about.a06')}
              </p>
            </div>
          </div>

          {/* The 3 Core Differences */}
          <div className="p-8 rounded-2xl border border-border bg-subtle/50">
            <h2 className="text-lg font-bold text-fg mb-4">
              {t('about.a07')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-start">
              <div>
                <h3 className="text-sm font-bold text-qtd-700 mb-1">{t('about.a08')}</h3>
                <p className="text-xs text-fg-muted leading-relaxed">
                  {t(trustCopy('about.a09'))}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-cyan-700 mb-1">{t('about.a10')}</h3>
                <p className="text-xs text-fg-muted leading-relaxed">
                  {t('about.a11')}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-gold-700 mb-1">{t('about.a12')}</h3>
                <p className="text-xs text-fg-muted leading-relaxed">
                  {t('about.a13')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Width Dark Section: What Quran Tech Directory Provides (مطابق لقسم معيار الجودة والموثوقية في الرئيسية) */}
      <section className="w-full py-16 sm:py-20 border-y border-border bg-qtd-950 text-white text-start relative overflow-hidden">
        {/* Interactive DotField Background from React Bits */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <DotField
            dotRadius={1.5}
            dotSpacing={14}
            bulgeStrength={67}
            glowRadius={0}
            sparkle={false}
            waveAmplitude={0}
            gradientFrom={dotColors.from}
            gradientTo={dotColors.to}
            glowColor="transparent"
          />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="mb-10 text-start">
            <span className="text-xs font-semibold text-qtd-400 uppercase tracking-wider block mb-2">
              {t('about.a14')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold leading-snug mb-3 text-white">
              {t('about.a15')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-2xl">
              {t('about.a16')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* 01 */}
            <div className="md:col-span-1 lg:col-span-2 p-6 rounded-2xl bg-qtd-900 border border-qtd-800 hover:border-qtd-700 transition-colors flex flex-col justify-between group shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-qtd-950 border border-qtd-800 text-qtd-400 flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-2xl font-black text-qtd-400/40 group-hover:text-qtd-400 transition-colors">
                    01
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {t('about.a17')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {t('about.a18')}
                </p>
              </div>
            </div>

            {/* 02 */}
            <div className="md:col-span-1 lg:col-span-2 p-6 rounded-2xl bg-qtd-900 border border-qtd-800 hover:border-qtd-700 transition-colors flex flex-col justify-between group shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-qtd-950 border border-qtd-800 text-cyan-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-2xl font-black text-cyan-400/40 group-hover:text-cyan-400 transition-colors">
                    02
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {t('about.a19')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {t(trustCopy('about.a20'))}
                </p>
              </div>
            </div>

            {/* 03 */}
            <div className="md:col-span-2 lg:col-span-2 p-6 rounded-2xl bg-qtd-900 border border-qtd-800 hover:border-qtd-700 transition-colors flex flex-col justify-between group shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-qtd-950 border border-qtd-800 text-gold-400 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-2xl font-black text-gold-400/40 group-hover:text-gold-400 transition-colors">
                    03
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {t('about.a21')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {t('about.a22')}
                </p>
              </div>
            </div>

            {/* 04 */}
            <div className="md:col-span-1 lg:col-span-3 p-6 rounded-2xl bg-qtd-900 border border-qtd-800 hover:border-qtd-700 transition-colors flex flex-col justify-between group shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-qtd-950 border border-qtd-800 text-emerald-400 flex items-center justify-center">
                    <MessagesSquare className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-2xl font-black text-emerald-400/40 group-hover:text-emerald-400 transition-colors">
                    04
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {t('about.a23')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {t('about.a24')}
                </p>
              </div>
            </div>

            {/* 05 */}
            <div className="md:col-span-1 lg:col-span-3 p-6 rounded-2xl bg-qtd-900 border border-qtd-800 hover:border-qtd-700 transition-colors flex flex-col justify-between group shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-qtd-950 border border-qtd-800 text-indigo-400 flex items-center justify-center">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-2xl font-black text-indigo-400/40 group-hover:text-indigo-400 transition-colors">
                    05
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {t('about.a25')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {t('about.a26')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Section - Contained in max-w-4xl */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-16 w-full text-start">
        <div className="flex flex-col gap-10 text-xs sm:text-sm text-fg leading-relaxed">
          {/* Ethical Quranic Tech Principles */}
          <div className="p-6 rounded-2xl border border-border bg-canvas">
            <h2 className="text-base font-bold text-fg mb-3">{t('about.a27')}</h2>
            <ol className="list-decimal list-inside space-y-2 text-xs text-fg-muted">
              <li>{t('about.a28')}</li>
              <li>{t('about.a29')}</li>
              <li>{t('about.a30')}</li>
              <li>{t('about.a31')}</li>
            </ol>
          </div>

          <div className="text-center pt-4">
            <Link to="/resources">
              <Button variant="primary" size="lg">
                {t('about.a32')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
