import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  PackageCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { LightboxModal } from '../../components/ui/LightboxModal';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import type { Project } from '../../types/portfolio';

export function ProjectDetailSections({ project }: { project: Project }) {
  const { lang, t } = useI18n();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const responsibilities =
    lang === 'vi' ? project.responsibilitiesVi : project.responsibilitiesEn;
  const deliverables =
    lang === 'vi' ? project.deliverablesVi : project.deliverablesEn;
  const challenges =
    lang === 'vi' ? project.challengesVi : project.challengesEn;
  const lessons = lang === 'vi' ? project.lessonsVi : project.lessonsEn;
  const mediaImages = Array.from(
    new Set(
      [project.coverImageUrl, ...(project.galleryUrls || [])].filter(
        (u): u is string => Boolean(u),
      ),
    ),
  );

  return (
    <div className="space-y-6">
      {/* Role & Responsibilities Spotlight */}
      <div className="rounded-2xl border border-accent/25 bg-accent/5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent/20 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <UserCheck className="h-4 w-4" />
            </span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-accent">
                {t('Vai trò & trách nhiệm trực tiếp', 'My Role & Ownership')}
              </div>
              <h2 className="text-base font-semibold text-ink">
                {lang === 'vi' ? project.roleVi : project.roleEn}
              </h2>
            </div>
          </div>

          {project.teamSize && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink">
              <Users className="h-3.5 w-3.5 text-faint" />
              {project.teamSize}
            </span>
          )}
        </div>

        {responsibilities.length > 0 && (
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {responsibilities.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5 text-sm leading-relaxed text-ink/90"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-subtle font-mono text-[10px] font-semibold text-muted">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Problem / Solution / Outcome Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
            {t('Bài toán', 'Problem')}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink/90">
            {lang === 'vi' ? project.problemVi : project.problemEn}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
            {t('Giải pháp kỹ thuật', 'Technical Solution')}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink/90">
            {lang === 'vi' ? project.solutionVi : project.solutionEn}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
            {t('Kết quả đạt được', 'Outcome')}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink/90">
            {lang === 'vi' ? project.impactVi : project.impactEn}
          </p>
        </div>
      </div>

      {/* Architecture & Deliverables Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-line bg-surface p-5 lg:col-span-7">
          <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
            {t('Kiến trúc hệ thống', 'System Architecture')}
          </div>
          <p className="text-sm leading-relaxed text-muted">
            {lang === 'vi'
              ? project.architectureNotesVi
              : project.architectureNotesEn}
          </p>
          {project.architectureMermaid && (
            <ArchitectureDiagram mermaid={project.architectureMermaid} />
          )}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.techStack.map((tech) => (
              <span key={tech} className="pill">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {deliverables.length > 0 && (
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
                <PackageCheck className="h-3.5 w-3.5 text-verified" />
                {t('Đầu ra đã bàn giao', 'Key Deliverables')}
              </div>
              <ul className="space-y-2 text-sm text-ink/90">
                {deliverables.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {challenges.length > 0 && (
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
                <AlertTriangle className="h-3.5 w-3.5 text-amber" />
                {t('Thách thức kỹ thuật', 'Technical Challenges')}
              </div>
              <ul className="space-y-2 text-sm text-muted">
                {challenges.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lessons && (
            <div className="rounded-xl border border-line bg-subtle/40 p-5">
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
                <Lightbulb className="h-3.5 w-3.5 text-accent" />
                {t('Bài học rút ra', 'Key Takeaway')}
              </div>
              <p className="text-sm leading-relaxed text-ink/90">{lessons}</p>
            </div>
          )}
        </div>
      </div>

      {/* Optional Project Gallery */}
      {mediaImages.length > 0 && (
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="mb-3 font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
            {t('Hình ảnh dự án', 'Project Gallery')}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {mediaImages.map((imgUrl, idx) => (
              <button
                key={imgUrl}
                type="button"
                data-cursor={t('Phóng to', 'Zoom')}
                onClick={() => setLightboxOpen(true)}
                className="overflow-hidden rounded-xl border border-line bg-subtle p-1"
              >
                <img
                  src={imgUrl}
                  alt={`${lang === 'vi' ? project.titleVi : project.titleEn} — ${idx + 1}`}
                  className="h-44 w-full rounded-lg object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      <LightboxModal
        open={lightboxOpen}
        title={lang === 'vi' ? project.titleVi : project.titleEn}
        images={mediaImages}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
