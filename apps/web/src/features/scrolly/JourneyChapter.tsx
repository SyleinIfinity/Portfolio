import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Image as ImageIcon } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { LightboxModal } from '../../components/ui/LightboxModal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AiTypedText } from '../effects/AiPrimitives';
import { ScrollReveal } from './ScrollReveal';
import type { Achievement, Education, Experience } from '../../types/portfolio';

export function JourneyChapter({
  experiences,
  education,
  achievements,
}: {
  experiences: Experience[];
  education: Education[];
  achievements: Achievement[];
}) {
  const { lang, t } = useI18n();
  const [activeCred, setActiveCred] = useState<Achievement | null>(null);

  return (
    <section
      id="journey"
      className="w-full scroll-mt-16 px-4 py-20 sm:px-6 lg:px-10 lg:py-24 xl:px-14"
    >
      <div className="mb-10 flex items-baseline gap-3">
        <span className="font-mono text-xs font-medium text-accent">04</span>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          <AiTypedText
            text={t('Hành trình & Chứng chỉ', 'Journey & Credentials')}
            startMs={8200}
            durationMs={600}
            targetId="activity-header"
            caretColor="#0284C7"
          />
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left: minimal timeline pins (no boxes, no verbose paragraphs) */}
        <div data-ai-target="activity-col" className="lg:col-span-6">
          <div className="relative space-y-8 border-l border-line pl-6">
            {experiences.map((exp, idx) => (
              <ScrollReveal key={exp.id} delayMs={Math.min(idx * 55, 165)}>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-accent"
                  />
                  <span className="font-mono text-[11px] text-accent tabular-nums-strict">
                    {exp.period}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-ink">
                    {lang === 'vi' ? exp.titleVi : exp.titleEn}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted">
                    {lang === 'vi' ? exp.organizationVi : exp.organizationEn}
                  </p>
                </div>
              </ScrollReveal>
            ))}

            {education.map((edu) => (
              <ScrollReveal key={edu.id} delayMs={180}>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-verified"
                  />
                  <span className="font-mono text-[11px] text-verified tabular-nums-strict">
                    {edu.period}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-ink">
                    {lang === 'vi' ? edu.institutionVi : edu.institutionEn}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted">
                    {lang === 'vi' ? edu.programVi : edu.programEn}
                    {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Right: sleek elevated credential cards */}
        <div data-ai-target="credentials-col" className="space-y-4 lg:col-span-6">
          {achievements.map((ach, idx) => {
            const displayStatus =
              ach.verificationStatus === 'VERIFIED' && ach.signatureValid
                ? 'VERIFIED'
                : ach.verificationStatus;

            return (
              <ScrollReveal key={ach.id} delayMs={idx * 65}>
                <div className="rounded-2xl border border-line/80 bg-surface/75 p-5 transition-colors hover:border-accent/45 hover:bg-surface">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-semibold leading-snug text-ink">
                        {lang === 'vi' ? ach.titleVi : ach.titleEn}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {lang === 'vi' ? ach.issuerVi : ach.issuerEn} · {ach.issueDate}
                      </p>
                    </div>
                    <StatusBadge status={displayStatus} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium">
                    <Link
                      to={`/verify/${encodeURIComponent(ach.verificationCode)}`}
                      data-cursor="VERIFY"
                      className="inline-flex items-center gap-1 text-accent hover:underline"
                    >
                      {t('Xác thực', 'Verify')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {ach.evidenceGallery.length > 0 && (
                      <button
                        type="button"
                        data-cursor="VIEW"
                        onClick={() => setActiveCred(ach)}
                        className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        {t('Ảnh gốc', 'Scan')}
                      </button>
                    )}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      <LightboxModal
        open={Boolean(activeCred)}
        title={activeCred ? (lang === 'vi' ? activeCred.titleVi : activeCred.titleEn) : ''}
        subtitle={
          activeCred
            ? `${lang === 'vi' ? activeCred.issuerVi : activeCred.issuerEn} · ${activeCred.issueDate}`
            : undefined
        }
        images={activeCred?.evidenceGallery || []}
        onClose={() => setActiveCred(null)}
      />
    </section>
  );
}
