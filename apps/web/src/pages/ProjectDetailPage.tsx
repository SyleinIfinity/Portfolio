import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { usePortfolio } from '../lib/portfolio-context';
import { FullContainer, HatchedDivider } from '../components/layout/Layout';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ErrorState, PageSkeleton } from '../components/ui/StateFeedback';
import { ProjectDetailSections } from '../features/projects/ProjectDetailSections';
import type { Project } from '../types/portfolio';

export function ProjectDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { lang, t } = useI18n();
  const { data } = usePortfolio();
  const [fetched, setFetched] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fromList = data?.projects?.find((p) => p.slug === slug) || null;
  const project = fromList || fetched;

  useEffect(() => {
    if (fromList || !slug) {
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    api
      .getProjectBySlug(slug)
      .then(setFetched)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug, fromList]);

  if (loading) return <PageSkeleton cards={3} />;
  if (error || !project) {
    return (
      <ErrorState
        message={error || t('Không tìm thấy dự án này.', 'Project not found.')}
      />
    );
  }

  const allProjects = data?.projects || [];
  const idx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProj = idx > 0 ? allProjects[idx - 1] : null;
  const nextProj = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;

  return (
    <div className="w-full">
      <FullContainer className="py-7">
        <Link
          to="/#work"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t('Tất cả dự án', 'All projects')}
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <span className="font-mono text-xs text-faint tabular-nums-strict">
                {project.period}
              </span>
              {project.teamSize && (
                <span className="inline-flex items-center gap-1 rounded-md border border-line bg-subtle px-2 py-0.5 text-[11px] text-muted">
                  <Users className="h-3 w-3" />
                  {project.teamSize}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-4xl">
              {lang === 'vi' ? project.titleVi : project.titleEn}
            </h1>
            <p className="text-sm font-medium text-muted">
              {lang === 'vi' ? project.roleVi : project.roleEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                className="btn-primary"
              >
                Live Demo
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                GitHub
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </FullContainer>

      <HatchedDivider />

      <FullContainer className="py-7">
        <ProjectDetailSections project={project} />

        {(prevProj || nextProj) && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            {prevProj ? (
              <Link
                to={`/projects/${encodeURIComponent(prevProj.slug)}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
                {lang === 'vi' ? prevProj.titleVi : prevProj.titleEn}
              </Link>
            ) : (
              <span />
            )}
            {nextProj && (
              <Link
                to={`/projects/${encodeURIComponent(nextProj.slug)}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
              >
                {lang === 'vi' ? nextProj.titleVi : nextProj.titleEn}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </FullContainer>
    </div>
  );
}
