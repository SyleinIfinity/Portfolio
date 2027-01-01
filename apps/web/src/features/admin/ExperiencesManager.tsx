import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { Experience } from '../../types/portfolio';

export function ExperiencesManager({
  items,
  busy,
  runAction,
}: {
  items: Experience[];
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [org, setOrg] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [editing, setEditing] = useState<Experience | null>(null);

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await runAction(
            () =>
              api.createEntity('experiences', {
                titleVi: title.trim(),
                titleEn: title.trim(),
                organizationVi: org.trim(),
                organizationEn: org.trim(),
                type: 'WORK',
                period: String(year),
                year: Number(year),
                summaryVi: '',
                summaryEn: '',
                highlightsVi: [],
                highlightsEn: [],
              }),
            t('Đã thêm hoạt động.', 'Added activity.'),
          );
          if (ok) {
            setTitle('');
            setOrg('');
          }
        }}
        className="grid grid-cols-1 items-end gap-3 rounded-xl border border-line bg-subtle/40 p-4 md:grid-cols-12"
      >
        <div className="md:col-span-5">
          <label className="mb-1 block text-xs text-muted">{t('Tiêu đề', 'Title')}</label>
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Tổ chức', 'Organization')}</label>
          <input type="text" required value={org} onChange={(e) => setOrg(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs text-muted">{t('Năm', 'Year')}</label>
          <input type="number" min={2015} max={2035} value={year} onChange={(e) => setYear(Number(e.target.value))} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary w-full py-2"><Plus className="h-3.5 w-3.5" />{t('Thêm', 'Add')}</button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-xl border border-line">
        {items.map((exp) =>
          editing?.id === exp.id ? (
            <form
              key={exp.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  () =>
                    api.updateEntity('experiences', exp.id, {
                      titleVi: editing.titleVi,
                      titleEn: editing.titleEn,
                      organizationVi: editing.organizationVi,
                      organizationEn: editing.organizationEn,
                      period: editing.period,
                      year: Number(editing.year),
                      summaryVi: editing.summaryVi,
                      summaryEn: editing.summaryEn,
                    }),
                  t('Đã cập nhật hoạt động.', 'Updated activity.'),
                );
                if (ok) setEditing(null);
              }}
              className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2"
            >
              <input type="text" required value={editing.titleVi} onChange={(e) => setEditing({ ...editing, titleVi: e.target.value })} placeholder="Title (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.titleEn} onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })} placeholder="Title (EN)" className="field-input text-xs" />
              <input type="text" required value={editing.organizationVi} onChange={(e) => setEditing({ ...editing, organizationVi: e.target.value })} placeholder="Org (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.organizationEn} onChange={(e) => setEditing({ ...editing, organizationEn: e.target.value })} placeholder="Org (EN)" className="field-input text-xs" />
              <input type="text" required value={editing.period} onChange={(e) => setEditing({ ...editing, period: e.target.value })} placeholder="Period" className="field-input text-xs" />
              <input type="number" min={2015} max={2035} required value={editing.year} onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })} placeholder="Year" className="field-input text-xs" />
              <textarea rows={2} value={editing.summaryVi} onChange={(e) => setEditing({ ...editing, summaryVi: e.target.value })} placeholder="Summary (VI)" className="field-input text-xs" />
              <textarea rows={2} value={editing.summaryEn} onChange={(e) => setEditing({ ...editing, summaryEn: e.target.value })} placeholder="Summary (EN)" className="field-input text-xs" />
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" disabled={busy} className="btn-primary py-1.5"><Check className="h-3.5 w-3.5" />{t('Lưu', 'Save')}</button>
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-1.5"><X className="h-3.5 w-3.5" />{t('Hủy', 'Cancel')}</button>
              </div>
            </form>
          ) : (
            <div key={exp.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="mr-2 font-mono text-xs text-faint">{exp.year}</span>
                <span className="font-medium text-ink">{exp.titleVi}</span>
                <span className="ml-2 text-xs text-muted">· {exp.organizationVi}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setEditing({ ...exp })} className="btn-secondary px-2.5 py-1"><Pencil className="h-3 w-3" />{t('Sửa', 'Edit')}</button>
                <button type="button" onClick={() => runAction(() => api.deleteEntity('experiences', exp.id), t('Đã xóa hoạt động.', 'Deleted.'))} className="btn-secondary border-danger/30 px-2.5 py-1 text-danger hover:bg-danger/10"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
