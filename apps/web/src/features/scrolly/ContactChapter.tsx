import { ArrowUp, ArrowUpRight, Download, Mail } from 'lucide-react';
import { getCvDownloadUrl } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { CopyButton } from '../../components/ui/CopyButton';
import { ScrollReveal } from './ScrollReveal';
import { scrollToSection } from './useScrollStory';
import type { Profile } from '../../types/portfolio';

export function ContactChapter({ profile }: { profile: Profile }) {
  const { lang, t } = useI18n();
  const availability =
    lang === 'vi' ? profile.availabilityVi : profile.availabilityEn;

  return (
    <section
      id="contact"
      data-ai-target="contact-cta"
      className="relative w-full scroll-mt-16 overflow-x-clip px-4 py-24 sm:px-6 lg:px-10 lg:py-28 xl:px-14"
    >
      <ScrollReveal>
        <div className="flex flex-col items-start justify-between gap-10 rounded-3xl border border-line/80 bg-surface/70 p-8 backdrop-blur-sm sm:p-12 lg:flex-row lg:items-end">
          <div>
            {availability && (
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-verified opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-verified" />
                </span>
                {availability}
              </div>
            )}

            <h2 className="mt-5 max-w-[16ch] text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              {t('Cùng xây dựng hệ thống tin cậy.', "Let's build reliable systems.")}
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                data-cursor="MAIL"
                className="btn-primary px-5 py-2.5 text-sm"
              >
                <Mail className="h-4 w-4" />
                {profile.email}
              </a>
              <CopyButton
                value={profile.email}
                label={t('Sao chép', 'Copy')}
                className="btn-secondary px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <div className="flex flex-wrap gap-2">
              <a
                href={getCvDownloadUrl(lang)}
                download
                data-cursor="PDF"
                className="btn-secondary"
              >
                <Download className="h-3.5 w-3.5" />
                CV (PDF)
              </a>
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN"
                  className="btn-secondary"
                >
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('about')}
              data-cursor="TOP"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-accent"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              {t('Đầu trang', 'Top')}
            </button>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
