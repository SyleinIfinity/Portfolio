import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Menu,
  Moon,
  MousePointer2,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useAiIntro } from '../../lib/ai-intro';
import { useCursorMode } from '../../lib/cursor';
import { useI18n } from '../../lib/i18n';
import { usePortfolio } from '../../lib/portfolio-context';
import { useTheme } from '../../lib/theme';
import { AiElement, AiTypedText } from '../../features/effects/AiPrimitives';
import {
  scrollToSection,
  useScrollStory,
  type NavSection,
} from '../../features/scrolly/useScrollStory';

function getInitials(name?: string): string {
  if (!name) return '•';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { lang, toggleLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { cursorMode, toggleCursorMode } = useCursorMode();
  const { active: aiActive } = useAiIntro();
  const { data } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const { progress, scrolled, activeSection } = useScrollStory(isHome);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems: { id: NavSection; label: string; external?: boolean }[] = [
    { id: 'about', label: t('Giới thiệu', 'About') },
    { id: 'skills', label: t('Kỹ năng', 'Skills') },
    { id: 'work', label: t('Dự án', 'Work') },
    { id: 'contact', label: t('Liên hệ', 'Contact'), external: true },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: NavSection,
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    if (isHome) {
      scrollToSection(id);
    } else {
      navigate(`/#${id}`);
    }
  };

  const fullName = data?.profile?.fullName || '';
  const showCompactBar = !isHome || scrolled;
  const activeNavId: NavSection =
    activeSection === 'journey' ? 'work' : activeSection;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        showCompactBar
          ? 'h-14 border-b border-line bg-surface/85 backdrop-blur-md'
          : aiActive
            ? 'h-16 bg-transparent'
            : 'h-16 border-b border-line/40 bg-canvas/75 backdrop-blur-sm'
      }`}
    >
      <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Brand */}
        <Link
          to="/#about"
          onClick={(e) => handleNavClick(e, 'about')}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label={fullName || t('Trang chủ', 'Home')}
        >
          <AiElement
            startMs={220}
            buildMs={620}
            targetId="header-logo"
            accentColor="#2563EB"
            sizeTag="28×28"
            variant="frame"
            as="span"
            className="inline-flex shrink-0 rounded-md"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink font-mono text-[11px] font-semibold text-surface transition-transform group-hover:scale-105">
              {getInitials(fullName)}
            </span>
          </AiElement>
          {fullName && (
            <span className="hidden text-sm font-semibold tracking-tight text-ink sm:inline">
              <AiTypedText
                text={fullName}
                startMs={740}
                durationMs={900}
                targetId="header-brand"
                caretColor="#EC4899"
              />
            </span>
          )}
        </Link>

        {/* Airy 4-link editorial scrollytelling nav (no boxed pills) */}
        <nav
          aria-label={t('Điều hướng chính', 'Main navigation')}
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {navItems.map((item, idx) => {
            const isActive = isHome && activeNavId === item.id;
            return (
              <AiElement
                key={item.id}
                startMs={1020 + idx * 280}
                buildMs={340}
                variant="pop"
                as="span"
                className="inline-flex"
              >
                <a
                  href={`/#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative inline-flex items-center gap-1 py-1 text-[14px] font-medium tracking-[-0.01em] transition-colors ${
                    isActive
                      ? 'text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <AiTypedText
                    text={item.label}
                    startMs={1060 + idx * 280}
                    durationMs={340}
                    targetId={`header-nav-${idx}`}
                    caretColor="#0891B2"
                  />
                  {item.external && (
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 left-0 right-0 h-[1.5px] origin-left rounded-full bg-accent transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </AiElement>
            );
          })}
        </nav>

        {/* Compact tools */}
        <div data-ai-target="header-tools" className="flex items-center gap-1.5">
          <AiElement startMs={1520} buildMs={320} variant="pop" as="span" className="inline-flex">
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line/80 bg-surface/80 px-2.5 text-xs text-muted transition-colors hover:bg-subtle hover:text-ink"
              aria-label={t('Tìm kiếm nhanh (Ctrl+K)', 'Quick search (⌘K)')}
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="hidden font-mono text-[10px] text-faint lg:inline-block">⌘K</kbd>
            </button>
          </AiElement>

          <AiElement startMs={1720} buildMs={320} variant="pop" as="span" className="hidden sm:inline-flex">
            <button
              type="button"
              onClick={toggleCursorMode}
              title={
                cursorMode === 'custom'
                  ? t('Tắt con trỏ tùy chỉnh', 'Switch to system cursor')
                  : t('Bật con trỏ tùy chỉnh', 'Enable custom cursor')
              }
              aria-label={t('Đổi kiểu con trỏ', 'Toggle cursor style')}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                cursorMode === 'custom'
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-line/80 bg-surface/80 text-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
            </button>
          </AiElement>

          <AiElement startMs={1920} buildMs={320} variant="pop" as="span" className="inline-flex">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex h-8 items-center justify-center rounded-lg border border-line/80 bg-surface/80 px-2.5 font-mono text-[11px] font-medium text-muted transition-colors hover:bg-subtle hover:text-ink"
              aria-label={t('Chuyển sang tiếng Anh', 'Switch to Vietnamese')}
            >
              {lang === 'vi' ? 'VI' : 'EN'}
            </button>
          </AiElement>

          <AiElement startMs={2120} buildMs={320} variant="pop" as="span" className="inline-flex">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line/80 bg-surface/80 text-muted transition-colors hover:bg-subtle hover:text-ink"
              aria-label={
                theme === 'light'
                  ? t('Bật chế độ tối', 'Enable dark mode')
                  : t('Bật chế độ sáng', 'Enable light mode')
              }
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
          </AiElement>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line/80 bg-surface/80 text-muted transition-colors hover:bg-subtle hover:text-ink md:hidden"
            aria-label={menuOpen ? t('Đóng menu', 'Close menu') : t('Mở menu', 'Open menu')}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Live scroll progress line on home (replaced by wipe line during AI intro) */}
      {aiActive ? (
        <AiElement
          startMs={120}
          buildMs={1180}
          variant="wipe-x"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-line"
        >
          <span className="sr-only">.</span>
        </AiElement>
      ) : (
        isHome && (
          <div
            aria-hidden="true"
            style={{ transform: `scaleX(${progress.toFixed(4)})` }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-accent"
          />
        )
      )}

      {menuOpen && (
        <nav
          aria-label={t('Điều hướng di động', 'Mobile navigation')}
          className="border-b border-line bg-surface px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className="inline-flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle"
              >
                <span>{item.label}</span>
                {item.external && <ArrowUpRight className="h-3.5 w-3.5 text-faint" />}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
