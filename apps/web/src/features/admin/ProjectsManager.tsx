import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { Project, ProjectStatus } from '../../types/portfolio';

const toLines = (arr?: string[]) => (arr || []).join('\n');
const fromLines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

export function ProjectsManager({
  items,
  busy,
  runAction,
}: {
  items: Project[];
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [period, setPeriod] = useState('');
  const [editing, setEditing] = useState<Project | null>(null);

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await runAction(
            () =>
              api.createEntity('projects', {
                slug: slug.trim().toLowerCase(),
                titleVi: title.trim(),
                titleEn: title.trim(),
                period: period.trim(),
                roleVi: '',
                roleEn: '',
                teamSize: '',
                status: 'IN_PROGRESS',
                problemVi: '',
                problemEn: '',
                solutionVi: '',
                solutionEn: '',
                architectureNotesVi: '',
                architectureNotesEn: '',
                impactVi: '',
                impactEn: '',
                responsibilitiesVi: [],
                responsibilitiesEn: [],
                deliverablesVi: [],
                deliverablesEn: [],
                challengesVi: [],
                challengesEn: [],
                lessonsVi: '',
                lessonsEn: '',
                techStack: [],
                digitalDomains: ['PROBLEM_SOLVING'],
                featured: false,
              }),
            t('Đã thêm dự án mới.', 'Added project.'),
          );
          if (ok) {
            setTitle('');
            setSlug('');
            setPeriod('');
          }
        }}
        className="grid grid-cols-1 items-end gap-3 rounded-xl border border-line bg-subtle/40 p-4 md:grid-cols-12"
      >
        <div className="md:col-span-5">
          <label className="mb-1 block text-xs text-muted">{t('Tên dự án', 'Title')}</label>
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">Slug</label>
          <input type="text" required value={slug} onChange={(e) => setSlug(e.target.value)} className="field-input font-mono text-xs" />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs text-muted">{t('Thời gian', 'Period')}</label>
          <input type="text" required value={period} onChange={(e) => setPeriod(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary w-full py-2"><Plus className="h-3.5 w-3.5" />{t('Thêm', 'Add')}</button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-xl border border-line">
        {items.map((p) =>
          editing?.id === p.id ? (
            <form
              key={p.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  () =>
                    api.updateEntity('projects', p.id, {
                      titleVi: editing.titleVi,
                      titleEn: editing.titleEn,
                      roleVi: editing.roleVi,
                      roleEn: editing.roleEn,
                      teamSize: editing.teamSize,
                      period: editing.period,
                      status: editing.status,
                      featured: editing.featured,
                      problemVi: editing.problemVi,
                      problemEn: editing.problemEn,
                      solutionVi: editing.solutionVi,
                      solutionEn: editing.solutionEn,
                      impactVi: editing.impactVi,
                      impactEn: editing.impactEn,
                      responsibilitiesVi: editing.responsibilitiesVi,
                      responsibilitiesEn: editing.responsibilitiesEn,
                      deliverablesVi: editing.deliverablesVi,
                      deliverablesEn: editing.deliverablesEn,
                      challengesVi: editing.challengesVi,
                      challengesEn: editing.challengesEn,
                      lessonsVi: editing.lessonsVi,
                      lessonsEn: editing.lessonsEn,
                      coverImageUrl: editing.coverImageUrl?.trim() || null,
                      repoUrl: editing.repoUrl?.trim() || null,
                      liveUrl: editing.liveUrl?.trim() || null,
                    }),
                  t('Đã cập nhật chi tiết dự án.', 'Updated project details.'),
                );
                if (ok) setEditing(null);
              }}
              className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2"
            >
              <input type="text" required value={editing.titleVi} onChange={(e) => setEditing({ ...editing, titleVi: e.target.value })} placeholder="Title (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.titleEn} onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })} placeholder="Title (EN)" className="field-input text-xs" />
              <input type="text" value={editing.roleVi} onChange={(e) => setEditing({ ...editing, roleVi: e.target.value })} placeholder="Role (VI)" className="field-input text-xs" />
              <input type="text" value={editing.roleEn} onChange={(e) => setEditing({ ...editing, roleEn: e.target.value })} placeholder="Role (EN)" className="field-input text-xs" />
              <input type="text" value={editing.teamSize || ''} onChange={(e) => setEditing({ ...editing, teamSize: e.target.value })} placeholder="Team size" className="field-input text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })} className="field-input text-xs">
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                </select>
                <input type="text" required value={editing.period} onChange={(e) => setEditing({ ...editing, period: e.target.value })} placeholder="Period" className="field-input text-xs" />
              </div>

              <textarea rows={2} value={editing.problemVi} onChange={(e) => setEditing({ ...editing, problemVi: e.target.value })} placeholder="Problem (VI)" className="field-input text-xs" />
              <textarea rows={2} value={editing.problemEn} onChange={(e) => setEditing({ ...editing, problemEn: e.target.value })} placeholder="Problem (EN)" className="field-input text-xs" />
              <textarea rows={2} value={editing.solutionVi} onChange={(e) => setEditing({ ...editing, solutionVi: e.target.value })} placeholder="Solution (VI)" className="field-input text-xs" />
              <textarea rows={2} value={editing.solutionEn} onChange={(e) => setEditing({ ...editing, solutionEn: e.target.value })} placeholder="Solution (EN)" className="field-input text-xs" />
              <textarea rows={2} value={editing.impactVi} onChange={(e) => setEditing({ ...editing, impactVi: e.target.value })} placeholder="Impact (VI)" className="field-input text-xs" />
              <textarea rows={2} value={editing.impactEn} onChange={(e) => setEditing({ ...editing, impactEn: e.target.value })} placeholder="Impact (EN)" className="field-input text-xs" />

              <textarea rows={3} value={toLines(editing.responsibilitiesVi)} onChange={(e) => setEditing({ ...editing, responsibilitiesVi: fromLines(e.target.value) })} placeholder={t('Phụ trách chính VI (mỗi dòng 1 ý)', 'Responsibilities VI (1 per line)')} className="field-input text-xs" />
              <textarea rows={3} value={toLines(editing.responsibilitiesEn)} onChange={(e) => setEditing({ ...editing, responsibilitiesEn: fromLines(e.target.value) })} placeholder="Responsibilities EN (1 per line)" className="field-input text-xs" />
              <textarea rows={2} value={toLines(editing.deliverablesVi)} onChange={(e) => setEditing({ ...editing, deliverablesVi: fromLines(e.target.value) })} placeholder={t('Đầu ra VI (mỗi dòng 1 ý)', 'Deliverables VI (1 per line)')} className="field-input text-xs" />
              <textarea rows={2} value={toLines(editing.deliverablesEn)} onChange={(e) => setEditing({ ...editing, deliverablesEn: fromLines(e.target.value) })} placeholder="Deliverables EN (1 per line)" className="field-input text-xs" />
              <textarea rows={2} value={toLines(editing.challengesVi)} onChange={(e) => setEditing({ ...editing, challengesVi: fromLines(e.target.value) })} placeholder={t('Thách thức VI (mỗi dòng 1 ý)', 'Challenges VI (1 per line)')} className="field-input text-xs" />
              <textarea rows={2} value={toLines(editing.challengesEn)} onChange={(e) => setEditing({ ...editing, challengesEn: fromLines(e.target.value) })} placeholder="Challenges EN (1 per line)" className="field-input text-xs" />
              <textarea rows={2} value={editing.lessonsVi || ''} onChange={(e) => setEditing({ ...editing, lessonsVi: e.target.value })} placeholder="Lessons learned (VI)" className="field-input text-xs" />
              <textarea rows={2} value={editing.lessonsEn || ''} onChange={(e) => setEditing({ ...editing, lessonsEn: e.target.value })} placeholder="Lessons learned (EN)" className="field-input text-xs" />

              <input type="text" value={editing.coverImageUrl || ''} onChange={(e) => setEditing({ ...editing, coverImageUrl: e.target.value })} placeholder="Cover Image URL (/media/projects/...)" className="field-input font-mono text-xs md:col-span-2" />
              <input type="text" value={editing.repoUrl || ''} onChange={(e) => setEditing({ ...editing, repoUrl: e.target.value })} placeholder="Repo URL" className="field-input font-mono text-xs" />
              <input type="text" value={editing.liveUrl || ''} onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })} placeholder="Live URL" className="field-input font-mono text-xs" />

              <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink">
                  <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
                  {t('Nổi bật trên Trang chủ', 'Featured on Home')}
                </label>
                <div className="flex gap-2">
                  <button type="submit" disabled={busy} className="btn-primary py-1.5"><Check className="h-3.5 w-3.5" />{t('Lưu', 'Save')}</button>
                  <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-1.5"><X className="h-3.5 w-3.5" />{t('Hủy', 'Cancel')}</button>
                </div>
              </div>
            </form>
          ) : (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="font-medium text-ink">{p.titleVi}</span>
                <span className="ml-2 font-mono text-[11px] text-faint">{p.status} · {p.period}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setEditing({ ...p })} className="btn-secondary px-2.5 py-1"><Pencil className="h-3 w-3" />{t('Sửa', 'Edit')}</button>
                <button type="button" onClick={() => runAction(() => api.deleteEntity('projects', p.id), t('Đã xóa dự án.', 'Deleted.'))} className="btn-secondary border-danger/30 px-2.5 py-1 text-danger hover:bg-danger/10"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
