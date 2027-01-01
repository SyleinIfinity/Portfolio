import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AiTypedText } from '../effects/AiPrimitives';
import { ScrollReveal } from './ScrollReveal';
import type { Project } from '../../types/portfolio';

export function WorkChapter({ projects }: { projects: Project[] }) {
  const { lang, t } = useI18n();

  const sorted = useMemo(
    () =>
      [...projects].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'COMPLETED' ? -1 : 1;
        return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      }),
    [projects],
  );

  return (
    <section
      id="work"
      className="w-full scroll-mt-16 px-4 py-20 sm:px-6 lg:px-10 lg:py-24 xl:px-14"
    >
      <div className="mb-10 flex items-baseline gap-3">
        <span className="font-mono text-xs font-medium text-accent">03</span>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          <AiTypedText
            text={t('Dự án tiêu biểu', 'Selected Work')}
            startMs={7050}
            durationMs={600}
            targetId="projects-header"
            caretColor="#0284C7"
          />
        </h2>
      </div>

      {/* Spatial 2-column showcase cards — zero table rows */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {sorted.map((proj, idx) => {
          const plateNum = String(idx + 1).padStart(2, '0');
          return (
            <ScrollReveal key={proj.id} delayMs={Math.min(idx * 65, 195)}>
              <article
                data-ai-target={idx < 3 ? `project-card-${idx}` : undefined}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 sm:p-7 ${
                  proj.status === 'IN_PROGRESS'
                    ? 'border border-dashed border-line bg-surface/40 hover:border-amber/60 hover:bg-surface/70'
                    : 'border border-line/80 bg-surface/75 hover:border-accent/50 hover:bg-surface'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-accent tabular-nums-strict">
                        {plateNum}
                      </span>
                      <StatusBadge status={proj.status} />
                    </div>
                    <span className="font-mono text-[11px] text-faint tabular-nums-strict">
                      {proj.period}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                    {lang === 'vi' ? proj.titleVi : proj.titleEn}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-faint">
                    {lang === 'vi' ? proj.roleVi : proj.roleEn}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {lang === 'vi' ? proj.impactVi : proj.impactEn}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {proj.techStack.slice(0, 5).map((tech) => (
                      <span key={tech} className="pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
                  <Link
                    to={`/projects/${encodeURIComponent(proj.slug)}`}
                    data-cursor="CASE"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-transform group-hover:translate-x-0.5"
                  >
                    {t('Case study', 'Case study')}
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="flex items-center gap-4 text-xs font-medium">
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="LIVE"
                        className="inline-flex items-center gap-1 text-ink transition-colors hover:text-accent"
                      >
                        Live
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {proj.repoUrl && (
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="CODE"
                        className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink"
                      >
                        GitHub
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
