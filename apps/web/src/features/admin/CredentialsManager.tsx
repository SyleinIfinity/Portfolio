import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { Achievement } from '../../types/portfolio';

export function CredentialsManager({
  items,
  busy,
  runAction,
}: {
  items: Achievement[];
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [editing, setEditing] = useState<Achievement | null>(null);

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await runAction(
            () =>
              api.createEntity('achievements', {
                verificationCode: code.trim().toUpperCase(),
                titleVi: title.trim(),
                titleEn: title.trim(),
                issuerVi: issuer.trim(),
                issuerEn: issuer.trim(),
                issueDate: String(new Date().getFullYear()),
                category: 'CERTIFICATE',
                digitalDomain: 'SAFETY',
                descriptionVi: '',
                descriptionEn: '',
              }),
            t('Đã thêm chứng chỉ mới.', 'Added credential.'),
          );
          if (ok) {
            setCode('');
            setTitle('');
            setIssuer('');
          }
        }}
        className="grid grid-cols-1 items-end gap-3 rounded-xl border border-line bg-subtle/40 p-4 md:grid-cols-12"
      >
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Mã', 'Code')}</label>
          <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} className="field-input font-mono text-xs uppercase" />
        </div>
        <div className="md:col-span-4">
          <label className="mb-1 block text-xs text-muted">{t('Tên chứng chỉ', 'Title')}</label>
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs text-muted">{t('Đơn vị cấp', 'Issuer')}</label>
          <input type="text" required value={issuer} onChange={(e) => setIssuer(e.target.value)} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary w-full py-2"><Plus className="h-3.5 w-3.5" />{t('Thêm', 'Add')}</button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-xl border border-line">
        {items.map((a) =>
          editing?.id === a.id ? (
            <form
              key={a.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  () =>
                    api.updateEntity('achievements', a.id, {
                      verificationCode: editing.verificationCode.trim().toUpperCase(),
                      titleVi: editing.titleVi,
                      titleEn: editing.titleEn,
                      issuerVi: editing.issuerVi,
                      issuerEn: editing.issuerEn,
                      issueDate: editing.issueDate,
                      descriptionVi: editing.descriptionVi,
                      descriptionEn: editing.descriptionEn,
                    }),
                  t('Đã cập nhật chứng chỉ.', 'Updated credential.'),
                );
                if (ok) setEditing(null);
              }}
              className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2"
            >
              {a.verificationStatus === 'VERIFIED' && (
                <div className="rounded-lg border border-amber/30 bg-amber/10 px-3 py-2 text-xs text-amber md:col-span-2">
                  {t(
                    'Sửa mã, tên, đơn vị cấp hoặc ngày cấp của chứng chỉ đã xác thực sẽ đưa trạng thái về PENDING.',
                    'Editing core fields on a verified credential resets its status to PENDING.',
                  )}
                </div>
              )}
              <input type="text" required value={editing.verificationCode} onChange={(e) => setEditing({ ...editing, verificationCode: e.target.value })} placeholder="Code" className="field-input font-mono text-xs uppercase" />
              <input type="text" required value={editing.issueDate} onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })} placeholder="Issue Date" className="field-input text-xs" />
              <input type="text" required value={editing.titleVi} onChange={(e) => setEditing({ ...editing, titleVi: e.target.value })} placeholder="Title (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.titleEn} onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })} placeholder="Title (EN)" className="field-input text-xs" />
              <input type="text" required value={editing.issuerVi} onChange={(e) => setEditing({ ...editing, issuerVi: e.target.value })} placeholder="Issuer (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.issuerEn} onChange={(e) => setEditing({ ...editing, issuerEn: e.target.value })} placeholder="Issuer (EN)" className="field-input text-xs" />
              <textarea rows={2} value={editing.descriptionVi} onChange={(e) => setEditing({ ...editing, descriptionVi: e.target.value })} placeholder="Description (VI)" className="field-input text-xs" />
              <textarea rows={2} value={editing.descriptionEn} onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })} placeholder="Description (EN)" className="field-input text-xs" />
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" disabled={busy} className="btn-primary py-1.5"><Check className="h-3.5 w-3.5" />{t('Lưu', 'Save')}</button>
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-1.5"><X className="h-3.5 w-3.5" />{t('Hủy', 'Cancel')}</button>
              </div>
            </form>
          ) : (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="mr-2 font-mono text-xs text-faint">{a.verificationCode}</span>
                <span className="font-medium text-ink">{a.titleVi}</span>
                <span className="ml-2 font-mono text-[11px] text-muted">{a.verificationStatus}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setEditing({ ...a })} className="btn-secondary px-2.5 py-1"><Pencil className="h-3 w-3" />{t('Sửa', 'Edit')}</button>
                <button type="button" onClick={() => runAction(() => api.deleteEntity('achievements', a.id), t('Đã xóa chứng chỉ.', 'Deleted.'))} className="btn-secondary border-danger/30 px-2.5 py-1 text-danger hover:bg-danger/10"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
