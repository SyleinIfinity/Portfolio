import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { Education } from '../../types/portfolio';

export function EducationManager({
  items,
  busy,
  runAction,
}: {
  items: Education[];
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [inst, setInst] = useState('');
  const [prog, setProg] = useState('');
  const [period, setPeriod] = useState('');
  const [editing, setEditing] = useState<Education | null>(null);

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await runAction(
            () =>
              api.createEntity('education', {
                institutionVi: inst.trim(),
                institutionEn: inst.trim(),
                programVi: prog.trim(),
                programEn: prog.trim(),
                period: period.trim(),
                gpa: null,
                highlightsVi: [],
                highlightsEn: [],
                courses: [],
              }),
            t('Đã thêm mục học vấn.', 'Added education.'),
          );
          if (ok) {
            setInst('');
            setProg('');
            setPeriod('');
          }
        }}
        className="grid grid-cols-1 items-end gap-3 rounded-xl border border-line bg-subtle/40 p-4 md:grid-cols-12"
      >
        <div className="md:col-span-4">
          <label className="mb-1 block text-xs text-muted">{t('Trường / Đơn vị', 'Institution')}</label>
          <input type="text" required value={inst} onChange={(e) => setInst(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-4">
          <label className="mb-1 block text-xs text-muted">{t('Ngành học', 'Program')}</label>
          <input type="text" required value={prog} onChange={(e) => setProg(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs text-muted">{t('Thời gian', 'Period')}</label>
          <input type="text" required value={period} onChange={(e) => setPeriod(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary w-full py-2">
            <Plus className="h-3.5 w-3.5" />
            {t('Thêm', 'Add')}
          </button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-xl border border-line">
        {items.map((edu) =>
          editing?.id === edu.id ? (
            <form
              key={edu.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  () =>
                    api.updateEntity('education', edu.id, {
                      institutionVi: editing.institutionVi,
                      institutionEn: editing.institutionEn,
                      programVi: editing.programVi,
                      programEn: editing.programEn,
                      period: editing.period,
                      gpa: editing.gpa || null,
                    }),
                  t('Đã cập nhật học vấn.', 'Updated education.'),
                );
                if (ok) setEditing(null);
              }}
              className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2"
            >
              <input type="text" required value={editing.institutionVi} onChange={(e) => setEditing({ ...editing, institutionVi: e.target.value })} placeholder="Institution (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.institutionEn} onChange={(e) => setEditing({ ...editing, institutionEn: e.target.value })} placeholder="Institution (EN)" className="field-input text-xs" />
              <input type="text" required value={editing.programVi} onChange={(e) => setEditing({ ...editing, programVi: e.target.value })} placeholder="Program (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.programEn} onChange={(e) => setEditing({ ...editing, programEn: e.target.value })} placeholder="Program (EN)" className="field-input text-xs" />
              <input type="text" required value={editing.period} onChange={(e) => setEditing({ ...editing, period: e.target.value })} placeholder="Period" className="field-input text-xs" />
              <input type="text" value={editing.gpa || ''} onChange={(e) => setEditing({ ...editing, gpa: e.target.value })} placeholder="GPA" className="field-input text-xs" />
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" disabled={busy} className="btn-primary py-1.5"><Check className="h-3.5 w-3.5" />{t('Lưu', 'Save')}</button>
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-1.5"><X className="h-3.5 w-3.5" />{t('Hủy', 'Cancel')}</button>
              </div>
            </form>
          ) : (
            <div key={edu.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="font-medium text-ink">{edu.institutionVi}</span>
                <span className="ml-2 text-xs text-muted">{edu.programVi} · {edu.period}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setEditing({ ...edu })} className="btn-secondary px-2.5 py-1"><Pencil className="h-3 w-3" />{t('Sửa', 'Edit')}</button>
                <button type="button" onClick={() => runAction(() => api.deleteEntity('education', edu.id), t('Đã xóa học vấn.', 'Deleted.'))} className="btn-secondary border-danger/30 px-2.5 py-1 text-danger hover:bg-danger/10"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
