import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Download,
} from 'lucide-react';
import { getCvDownloadUrl } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { AiElement, AiTypedText } from '../effects/AiPrimitives';
import { scrollToSection } from '../scrolly/useScrollStory';
import { SystemsTopology } from './SystemsTopology';
import type { Profile } from '../../types/portfolio';

export function HeroSection({
  profile,
  hasVerifiedCredential,
  scrolled = false,
  scrollY = 0,
}: {
  profile: Profile;
  hasVerifiedCredential: boolean;
  scrolled?: boolean;
  scrollY?: number;
}) {
  const { lang, t } = useI18n();

  const roleTitle = lang === 'vi' ? profile.roleTitleVi : profile.roleTitleEn;
  const bio = lang === 'vi' ? profile.bioVi : profile.bioEn;
  const parallaxY = Math.min(72, scrollY * 0.12);

  return (
    <section
      id="about"
      className="relative flex min-h-[calc(100svh-4rem)] w-full scroll-mt-16 flex-col justify-between overflow-x-clip"
    >
      {/* Scientific coordinate grid & cyan/emerald luminescence */}
      <div
        aria-hidden="true"
        style={{ transform: `translate3d(0, ${parallaxY.toFixed(1)}px, 0)` }}
        className="blueprint-hero-bg pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 flex flex-1 flex-col justify-center">
        <div className="w-full px-4 py-12 sm:px-6 lg:px-10 lg:py-16 xl:px-14">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left: Identity & CTA */}
            <div className="lg:col-span-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-6">
                <AiElement
                  startMs={2550}
                  buildMs={1050}
                  targetId="hero-avatar"
                  accentColor="#0284C7"
                  sizeTag="112×112"
                  variant="frame"
                  className="shrink-0 rounded-2xl"
                >
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="h-24 w-24 shrink-0 rounded-2xl border-2 border-accent/25 bg-subtle object-cover object-[50%_22%] shadow-lg ring-4 ring-canvas/80 dark:brightness-[0.94] sm:h-28 sm:w-28"
                  />
                </AiElement>

                <div className="min-w-0 flex-1 sm:pb-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-3xl font-bold tracking-[-0.035em] text-ink sm:text-5xl xl:text-[56px] xl:leading-[1.05]">
                      <AiTypedText
                        text={profile.fullName}
                        startMs={2650}
                        durationMs={1200}
                        targetId="hero-name"
                        caretColor="#0284C7"
                      />
                    </h1>
                    {hasVerifiedCredential && (
                      <AiElement
                        startMs={3900}
                        buildMs={340}
                        targetId="hero-verified"
                        variant="pop"
                        as="span"
                        className="inline-flex"
                      >
                        <button
                          type="button"
                          onClick={() => scrollToSection('journey')}
                          data-cursor={t('Chứng chỉ', 'Verify')}
                          className="text-accent transition-opacity hover:opacity-80"
                          aria-label={t('Chứng chỉ đã xác thực', 'Verified credentials')}
                        >
                          <BadgeCheck className="h-5 w-5 sm:h-6 sm:w-6" />
                        </button>
                      </AiElement>
                    )}
                  </div>
                  <p className="mt-2 font-mono text-sm font-medium tracking-wide text-accent sm:text-[15px]">
                    <AiTypedText
                      text={roleTitle}
                      startMs={3550}
                      durationMs={1200}
                      targetId="hero-role"
                      caretColor="#22D3EE"
                    />
                  </p>
                </div>
              </div>

              <p className="mt-8 max-w-[60ch] text-base leading-relaxed text-muted sm:text-lg">
                <AiTypedText
                  text={bio}
                  startMs={4250}
                  durationMs={1750}
                  targetId="hero-bio"
                  caretColor="#10B981"
                />
              </p>

              <div
                data-ai-target="hero-cta-row"
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <AiElement startMs={5250} buildMs={320} variant="pop" as="span" className="inline-flex">
                  <a href={getCvDownloadUrl(lang)} download data-cursor="PDF" className="btn-primary px-5 py-2.5">
                    <Download className="h-3.5 w-3.5" />
                    {t('Tải CV (PDF)', 'Download CV')}
                  </a>
                </AiElement>

                <AiElement startMs={5420} buildMs={320} variant="pop" as="span" className="inline-flex">
                  <a
                    href="#work"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('work');
                    }}
                    data-cursor="WORK"
                    className="btn-secondary px-5 py-2.5"
                  >
                    {t('Xem dự án', 'Selected work')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </AiElement>

                {profile.githubUrl && (
                  <AiElement startMs={5590} buildMs={320} variant="pop" as="span" className="inline-flex">
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN"
                      className="btn-ghost px-3 py-2.5"
                    >
                      GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </AiElement>
                )}

                {profile.linkedinUrl && (
                  <AiElement startMs={5760} buildMs={320} variant="pop" as="span" className="inline-flex">
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN"
                      className="btn-ghost px-3 py-2.5"
                    >
                      LinkedIn
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </AiElement>
                )}
              </div>
            </div>

            {/* Right: Interactive live SVG systems topology (replaces table-style Quick Facts) */}
            <SystemsTopology profile={profile} />
          </div>
        </div>
      </div>

      {/* Minimal scroll cue */}
      <div
        className={`relative z-10 flex items-center justify-center pb-8 pt-6 transition-opacity duration-300 ${
          scrolled ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => scrollToSection('skills')}
          aria-label={t('Cuộn xuống', 'Scroll down')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line/80 bg-surface/60 text-muted backdrop-blur-sm transition-colors hover:border-accent/50 hover:text-accent"
        >
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
