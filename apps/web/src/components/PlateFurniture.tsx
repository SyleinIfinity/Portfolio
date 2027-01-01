import { staticDemo } from '../lib/api';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import type { HealthPayload } from '../types/portfolio';

export function CrosshairMark({ className = '' }: { className?: string }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none text-plate-ink/75 ${className}`}
    >
      <path d="M6.5 0V13M0 6.5H13" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function PlateFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <CrosshairMark className="absolute -left-2 -top-2 z-10" />
      <CrosshairMark className="absolute -right-2 -top-2 z-10" />
      <CrosshairMark className="absolute -bottom-2 -left-2 z-10" />
      <CrosshairMark className="absolute -bottom-2 -right-2 z-10" />
      {children}
    </div>
  );
}

export function RegistrationRule({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-between py-2 text-plate-ink/60 ${className}`}
    >
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-plate-ink/70" />
        <span className="h-1.5 w-1.5 rounded-full border border-plate-ink/60" />
        <span className="h-1.5 w-1.5 rounded-full border border-plate-ink/60" />
      </div>
      <CrosshairMark />
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full border border-plate-ink/60" />
        <span className="h-1.5 w-1.5 rounded-full border border-plate-ink/60" />
        <span className="h-1.5 w-1.5 rounded-full bg-plate-ink/70" />
      </div>
    </div>
  );
}

export function VerificationSealStamp({
  domain,
  to = '/verify/UTE-VNPT-2026-01',
}: {
  domain: string;
  to?: string;
}) {
  // Perimeter for r=52 is ~326.7px; concise ring text keeps balanced spacing with zero collision
  const ringText = 'ED25519 VERIFIED · .ID.VN · UTE 2026 · ';
  return (
    <Link
      to={to}
      aria-label={`Xác thực mật mã hồ sơ ${domain}`}
      className="plate-stamp-wrap group block h-24 w-24 sm:h-32 sm:w-32 rounded-full focus-visible:outline-2"
    >
      <svg
        viewBox="0 0 140 140"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="Con dấu xác thực Ed25519"
      >
        <defs>
          <path
            id="plateSealCirclePath"
            d="M 70, 70 m -52, 0 a 52,52 0 1,1 104,0 a 52,52 0 1,1 -104,0"
          />
        </defs>
        <circle
          cx="70"
          cy="70"
          r="66"
          fill="#DCDDF3"
          fillOpacity="0.96"
          stroke="#2E3266"
          strokeWidth="1"
          strokeOpacity="0.3"
        />
        <g className="plate-stamp-ring">
          <text
            fill="#2E3266"
            fontSize="8.2"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.15"
            textLength="314"
          >
            <textPath href="#plateSealCirclePath" startOffset="0%">
              {ringText}
            </textPath>
          </text>
        </g>
        <g
          stroke="#2E3266"
          strokeWidth="1.4"
          strokeLinecap="square"
          fill="none"
          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          <path d="M58 82L82 58" />
          <path d="M64 58H82V76" />
        </g>
      </svg>
    </Link>
  );
}

export function TopTokenBar({
  health,
  domain,
}: {
  health: HealthPayload | null;
  domain: string;
}) {
  const { lang, toggleLang, t } = useI18n();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const isDashboard = location.pathname === '/';
  const sectionLinks = [
    { href: '#m1-profile', label: 'M1' },
    { href: '#m2-education', label: 'M2' },
    { href: '#m3-skills', label: 'M3' },
    { href: '#m4-projects', label: 'M4' },
    { href: '#m5-achievements', label: 'M5' },
    { href: '#m6-experience', label: 'M6' },
    { href: '#m7-journal', label: 'M7' },
  ];

  return (
    <header className="sticky top-0 z-40 h-[72px] border-b border-plate-hairline bg-plate-ground">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-plate-ink font-mono text-[11px] font-medium tracking-[0.08em] text-plate-ink transition-colors hover:bg-plate-ink hover:text-plate-ground"
            aria-label="Trang chủ e-Portfolio Phan Văn Khánh"
          >
            PVK
          </Link>
          <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted truncate">
            <span className="text-plate-ink">{domain}</span>
            <span aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums-strict">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  health?.db === 'connected'
                    ? 'bg-plate-verified'
                    : 'bg-plate-amber'
                }`}
              />
              {staticDemo ? t('DEMO · CHỈ ĐỌC', 'READ-ONLY DEMO') : health
                ? `API ${health.dbLatencyMs}ms`
                : t('ĐANG KIỂM TRA', 'CHECKING')}
            </span>
          </div>
        </div>

        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em]"
        >
          {isDashboard ? (
            sectionLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-plate-muted transition-colors hover:text-plate-ink"
              >
                {item.label}
              </a>
            ))
          ) : (
            <Link
              to="/"
              className="text-plate-muted transition-colors hover:text-plate-ink"
            >
              {t('BẢNG TỔNG QUAN', 'DASHBOARD')}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 border border-plate-hairline px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink transition-colors hover:border-plate-ink"
            aria-label={t('Chuyển sang tiếng Anh', 'Switch to Vietnamese')}
          >
            <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
            <ArrowLeftRight className="h-3 w-3 text-plate-muted" />
            <span>{lang === 'vi' ? 'EN' : 'VI'}</span>
          </button>

          <Link
            to="/verify/UTE-VNPT-2026-01"
            className="hidden sm:inline-flex items-center gap-1.5 border border-plate-hairline px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-plate-ink transition-colors hover:border-plate-ink hover:bg-plate-seal/40"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-plate-verified" />
            {t('XÁC THỰC', 'VERIFY')}
          </Link>

          {!staticDemo && (<Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1 border border-plate-ink px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-plate-ink transition-colors hover:bg-plate-ink hover:text-plate-ground"
          >
            {t('QUẢN TRỊ', 'ADMIN')}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>)}

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center border border-plate-ink text-plate-ink"
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-b border-plate-hairline bg-plate-ground px-4 py-4 lg:hidden">
          <div className="flex flex-wrap gap-3 pb-3 border-b border-plate-hairline font-mono text-[11px] uppercase tracking-[0.14em]">
            {isDashboard ? (
              sectionLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="border border-plate-hairline px-2.5 py-1.5 text-plate-ink"
                >
                  {item.label}
                </a>
              ))
            ) : (
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="border border-plate-hairline px-2.5 py-1.5 text-plate-ink"
              >
                {t('BẢNG TỔNG QUAN', 'DASHBOARD')}
              </Link>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/verify/UTE-VNPT-2026-01"
              onClick={() => setMenuOpen(false)}
              className="plate-btn-secondary flex-1 py-2"
            >
              {t('XÁC THỰC QR', 'VERIFY')}
            </Link>
            {!staticDemo && (<Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="plate-btn-primary flex-1 py-2"
            >
              {t('QUẢN TRỊ / DUYỆT', 'ADMIN / VERIFIER')}
            </Link>)}
          </div>
        </div>
      )}
    </header>
  );
}
