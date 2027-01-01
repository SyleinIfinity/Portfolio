import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { AiBuildIntro } from '../../features/effects/AiBuildIntro';
import { AiElement } from '../../features/effects/AiPrimitives';
import { CommandPalette } from './CommandPalette';
import { Footer } from './Footer';
import { Header } from './Header';

export function FullContainer({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`w-full px-4 sm:px-6 lg:px-10 xl:px-14 ${className}`}>
      {children}
    </div>
  );
}

export function HatchedDivider() {
  return <div aria-hidden="true" className="hatched-band h-6 w-full" />;
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: React.ReactNode;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-wrap items-end justify-between gap-2 border-b border-line px-4 py-4 sm:px-6 lg:px-10 xl:px-14">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col bg-surface text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-ink"
      >
        {t('Chuyển đến nội dung chính', 'Skip to main content')}
      </a>

      <AiBuildIntro />

      <Header onOpenPalette={() => setPaletteOpen(true)} />

      <main id="main-content" className="w-full flex-1">
        {children}
      </main>

      <AiElement startMs={9050} buildMs={600} targetId="footer-bar" variant="fade-up">
        <div aria-hidden="true" className="signal-divider" />
        <Footer />
      </AiElement>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  );
}
