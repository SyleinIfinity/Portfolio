import { Link } from 'react-router-dom';
import { getCvDownloadUrl, staticDemo } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { usePortfolio } from '../../lib/portfolio-context';

export function Footer() {
  const { lang, t } = useI18n();
  const { data } = usePortfolio();

  const fullName = data?.profile?.fullName || '';
  const domain = data?.profile?.domain || '';
  const githubUrl = data?.profile?.githubUrl || '';

  return (
    <footer className="w-full border-t border-line bg-surface px-4 py-6 sm:px-6 lg:px-10 xl:px-14">
      <div className="flex flex-col gap-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <div>
          © {new Date().getFullYear()}
          {fullName ? ` ${fullName}` : ''}
          {domain ? ` · ${domain}` : ''}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-ink"
            >
              GitHub
            </a>
          )}
          <a
            href={getCvDownloadUrl(lang)}
            download
            className="transition-colors hover:text-ink"
          >
            CV (PDF)
          </a>
          <Link to="/verify" className="transition-colors hover:text-ink">
            {t('Xác thực', 'Verify')}
          </Link>
          {staticDemo ? (
            <span>{t('Bản mẫu chỉ đọc', 'Read-only demo')}</span>
          ) : (
            <>
              <a
                href="/api/docs"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink"
              >
                API Docs
              </a>
              <Link
                to="/admin"
                className="text-faint transition-colors hover:text-ink"
              >
                {t('Quản trị', 'Admin')}
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
