import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Home,
  Languages,
  Mail,
  Moon,
  MousePointer2,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { getCvDownloadUrl } from '../../lib/api';
import { useCursorMode } from '../../lib/cursor';
import { useI18n } from '../../lib/i18n';
import { usePortfolio } from '../../lib/portfolio-context';
import { useTheme } from '../../lib/theme';
import { scrollToSection } from '../../features/scrolly/useScrollStory';

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, toggleLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { cursorMode, toggleCursorMode } = useCursorMode();
  const { data } = usePortfolio();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  const actions = useMemo<PaletteAction[]>(() => {
    const goToSection = (id: string) => {
      if (location.pathname === '/') {
        scrollToSection(id);
      } else {
        navigate(`/#${id}`);
      }
    };

    const pagesGroup = t('Điều hướng', 'Chapters');
    const projectsGroup = t('Dự án', 'Work');
    const credsGroup = t('Chứng chỉ', 'Credentials');
    const quickGroup = t('Thao tác nhanh', 'Quick Actions');

    const list: PaletteAction[] = [
      { id: 'nav-about', group: pagesGroup, label: t('Giới thiệu', 'About'), subtitle: '#about', icon: <Home className="h-4 w-4" />, run: () => goToSection('about') },
      { id: 'nav-skills', group: pagesGroup, label: t('Kỹ năng', 'Skills'), subtitle: '#skills', icon: <Code2 className="h-4 w-4" />, run: () => goToSection('skills') },
      { id: 'nav-work', group: pagesGroup, label: t('Dự án', 'Work'), subtitle: '#work', icon: <FolderGit2 className="h-4 w-4" />, run: () => goToSection('work') },
      { id: 'nav-journey', group: pagesGroup, label: t('Hành trình & Chứng chỉ', 'Journey & Credentials'), subtitle: '#journey', icon: <Award className="h-4 w-4" />, run: () => goToSection('journey') },
      { id: 'nav-contact', group: pagesGroup, label: t('Liên hệ', 'Contact'), subtitle: '#contact', icon: <Mail className="h-4 w-4" />, run: () => goToSection('contact') },
      { id: 'nav-verify', group: credsGroup, label: t('Xác thực chứng chỉ', 'Verify Credential'), subtitle: '/verify', icon: <ShieldCheck className="h-4 w-4" />, run: () => navigate('/verify') },
    ];

    data?.projects?.forEach((proj) => {
      list.push({
        id: `proj-${proj.id}`,
        group: projectsGroup,
        label: lang === 'vi' ? proj.titleVi : proj.titleEn,
        subtitle: proj.period,
        icon: <FolderGit2 className="h-4 w-4" />,
        run: () => navigate(`/projects/${encodeURIComponent(proj.slug)}`),
      });
    });

    data?.achievements?.forEach((ach) => {
      list.push({
        id: `ach-${ach.id}`,
        group: credsGroup,
        label: lang === 'vi' ? ach.titleVi : ach.titleEn,
        subtitle: ach.verificationCode,
        icon: <ShieldCheck className="h-4 w-4" />,
        run: () => navigate(`/verify/${encodeURIComponent(ach.verificationCode)}`),
      });
    });

    list.push({
      id: 'act-cursor',
      group: quickGroup,
      label:
        cursorMode === 'custom'
          ? t('Dùng con trỏ hệ thống', 'Use system cursor')
          : t('Bật con trỏ tùy chỉnh', 'Enable custom cursor'),
      icon: <MousePointer2 className="h-4 w-4" />,
      run: toggleCursorMode,
    });

    list.push({
      id: 'act-cv',
      group: quickGroup,
      label: t('Tải CV (PDF)', 'Download CV (PDF)'),
      subtitle: lang.toUpperCase(),
      icon: <Download className="h-4 w-4" />,
      run: () => window.open(getCvDownloadUrl(lang), '_blank', 'noopener,noreferrer'),
    });

    if (data?.profile?.email) {
      list.push({
        id: 'act-email',
        group: quickGroup,
        label: copied ? t('Đã sao chép email', 'Email copied') : t('Sao chép email', 'Copy email'),
        subtitle: data.profile.email,
        icon: copied ? <Check className="h-4 w-4 text-verified" /> : <Copy className="h-4 w-4" />,
        run: () => {
          navigator.clipboard?.writeText(data.profile.email).catch(() => null);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        },
      });
    }

    if (data?.profile?.githubUrl) {
      list.push({
        id: 'act-gh',
        group: quickGroup,
        label: 'GitHub',
        subtitle: data.profile.githubUrl.replace(/^https?:\/\//, ''),
        icon: <ExternalLink className="h-4 w-4" />,
        run: () => window.open(data.profile.githubUrl, '_blank', 'noopener,noreferrer'),
      });
    }

    list.push(
      {
        id: 'act-theme',
        group: quickGroup,
        label: theme === 'light' ? t('Chế độ Tối', 'Dark mode') : t('Chế độ Sáng', 'Light mode'),
        icon: theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />,
        run: toggleTheme,
      },
      {
        id: 'act-lang',
        group: quickGroup,
        label: lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt',
        icon: <Languages className="h-4 w-4" />,
        run: toggleLang,
      },
    );

    return list;
  }, [data, lang, theme, cursorMode, copied, location.pathname, navigate, toggleLang, toggleTheme, toggleCursorMode, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.subtitle && i.subtitle.toLowerCase().includes(q)),
    );
  }, [actions, query]);

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((p) => (filtered.length ? (p + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((p) => (filtered.length ? (p - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  const grouped: { group: string; items: { item: PaletteAction; idx: number }[] }[] = [];
  filtered.forEach((item, idx) => {
    let bucket = grouped.find((g) => g.group === item.group);
    if (!bucket) {
      bucket = { group: item.group, items: [] };
      grouped.push(bucket);
    }
    bucket.items.push({ item, idx });
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Tìm kiếm nhanh', 'Command Palette')}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[14vh] backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-faint" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Tìm mục, dự án, thao tác...', 'Jump to chapters, projects, or actions...')}
            className="w-full bg-transparent text-sm text-ink placeholder:text-faint focus:outline-none"
          />
          <kbd className="hidden rounded border border-line bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-faint sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted">
              {t('Không tìm thấy kết quả.', 'No matching commands.')}
            </div>
          ) : (
            grouped.map((section) => (
              <div key={section.group} className="mb-2 last:mb-0">
                <div className="px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
                  {section.group}
                </div>
                {section.items.map(({ item, idx }) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                      idx === activeIndex ? 'bg-subtle text-ink' : 'text-muted hover:bg-subtle/60 hover:text-ink'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0 text-faint">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.subtitle && (
                      <span className="max-w-[160px] shrink-0 truncate font-mono text-[11px] text-faint">
                        {item.subtitle}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
