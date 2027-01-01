import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { DOMAIN_OPTIONS, SKILL_CATEGORIES } from './constants';
import type { DigitalDomain, Skill, SkillCategory } from '../../types/portfolio';

export function SkillsManager({
  items,
  busy,
  runAction,
}: {
  items: Skill[];
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { lang, t } = useI18n();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('TECHNICAL');
  const [domain, setDomain] = useState<DigitalDomain>('PROBLEM_SOLVING');
  const [url, setUrl] = useState('');
  const [editing, setEditing] = useState<Skill | null>(null);

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await runAction(
            () =>
              api.createEntity('skills', {
                name: name.trim(),
                category,
                digitalDomain: domain,
                proficiency: 80,
                levelLabelVi: 'Thực hành tốt',
                levelLabelEn: 'Proficient',
                evidenceNoteVi: '',
                evidenceNoteEn: '',
                evidenceUrl: url.trim() || null,
              }),
            t('Đã thêm kỹ năng.', 'Added skill.'),
          );
          if (ok) {
            setName('');
            setUrl('');
          }
        }}
        className="grid grid-cols-1 items-end gap-3 rounded-xl border border-line bg-subtle/40 p-4 md:grid-cols-12"
      >
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Tên kỹ năng', 'Name')}</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Nhóm', 'Category')}</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as SkillCategory)} className="field-input">
            {SKILL_CATEGORIES.map((o) => (
              <option key={o.value} value={o.value}>{lang === 'vi' ? o.labelVi : o.labelEn}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Miền năng lực số', 'Domain')}</label>
          <select value={domain} onChange={(e) => setDomain(e.target.value as DigitalDomain)} className="field-input">
            {DOMAIN_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{lang === 'vi' ? o.labelVi : o.labelEn}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Link minh chứng', 'Evidence URL')}</label>
          <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} className="field-input text-xs" />
        </div>
        <div className="flex justify-end md:col-span-12">
          <button type="submit" disabled={busy} className="btn-primary py-2"><Plus className="h-3.5 w-3.5" />{t('Thêm kỹ năng', 'Add skill')}</button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-xl border border-line">
        {items.map((s) =>
          editing?.id === s.id ? (
            <form
              key={s.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  () =>
                    api.updateEntity('skills', s.id, {
                      name: editing.name,
                      category: editing.category,
                      digitalDomain: editing.digitalDomain,
                      levelLabelVi: editing.levelLabelVi,
                      levelLabelEn: editing.levelLabelEn,
                      evidenceNoteVi: editing.evidenceNoteVi,
                      evidenceNoteEn: editing.evidenceNoteEn,
                      evidenceUrl: editing.evidenceUrl?.trim() || null,
                    }),
                  t('Đã cập nhật kỹ năng.', 'Updated skill.'),
                );
                if (ok) setEditing(null);
              }}
              className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2"
            >
              <input type="text" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Name" className="field-input text-xs" />
              <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as SkillCategory })} className="field-input text-xs">
                {SKILL_CATEGORIES.map((o) => (
                  <option key={o.value} value={o.value}>{lang === 'vi' ? o.labelVi : o.labelEn}</option>
                ))}
              </select>
              <select value={editing.digitalDomain} onChange={(e) => setEditing({ ...editing, digitalDomain: e.target.value as DigitalDomain })} className="field-input text-xs">
                {DOMAIN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{lang === 'vi' ? o.labelVi : o.labelEn}</option>
                ))}
              </select>
              <input type="text" value={editing.evidenceUrl || ''} onChange={(e) => setEditing({ ...editing, evidenceUrl: e.target.value })} placeholder="Evidence URL" className="field-input font-mono text-xs" />
              <input type="text" value={editing.levelLabelVi} onChange={(e) => setEditing({ ...editing, levelLabelVi: e.target.value })} placeholder="Level (VI)" className="field-input text-xs" />
              <input type="text" value={editing.levelLabelEn} onChange={(e) => setEditing({ ...editing, levelLabelEn: e.target.value })} placeholder="Level (EN)" className="field-input text-xs" />
              <input type="text" value={editing.evidenceNoteVi} onChange={(e) => setEditing({ ...editing, evidenceNoteVi: e.target.value })} placeholder="Note (VI)" className="field-input text-xs" />
              <input type="text" value={editing.evidenceNoteEn} onChange={(e) => setEditing({ ...editing, evidenceNoteEn: e.target.value })} placeholder="Note (EN)" className="field-input text-xs" />
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" disabled={busy} className="btn-primary py-1.5"><Check className="h-3.5 w-3.5" />{t('Lưu', 'Save')}</button>
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-1.5"><X className="h-3.5 w-3.5" />{t('Hủy', 'Cancel')}</button>
              </div>
            </form>
          ) : (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="font-medium text-ink">{s.name}</span>
                <span className="ml-2 text-xs text-muted">{s.category} · {s.levelLabelVi}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setEditing({ ...s })} className="btn-secondary px-2.5 py-1"><Pencil className="h-3 w-3" />{t('Sửa', 'Edit')}</button>
                <button type="button" onClick={() => runAction(() => api.deleteEntity('skills', s.id), t('Đã xóa kỹ năng.', 'Deleted.'))} className="btn-secondary border-danger/30 px-2.5 py-1 text-danger hover:bg-danger/10"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
