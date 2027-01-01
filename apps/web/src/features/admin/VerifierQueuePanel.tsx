import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { Achievement } from '../../types/portfolio';

export function VerifierQueuePanel({
  queue,
  role,
  busy,
  runAction,
}: {
  queue: Achievement[];
  role: 'ADMIN' | 'VERIFIER';
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      {role === 'ADMIN' && (
        <div className="rounded-lg border border-amber/30 bg-amber/10 px-4 py-3 text-xs text-amber">
          {t(
            'Tài khoản ADMIN chỉ xem hàng đợi. Đăng nhập bằng tài khoản VERIFIER để ký duyệt hoặc thu hồi chứng chỉ.',
            'ADMIN is read-only here. Sign in as VERIFIER to sign or revoke credentials.',
          )}
        </div>
      )}

      {queue.map((ach) => (
        <div key={ach.id} className="space-y-2.5 rounded-xl border border-line bg-subtle/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono font-medium text-ink">{ach.verificationCode}</span>
              <StatusBadge status={ach.verificationStatus} />
            </div>
            <Link to={`/verify/${ach.verificationCode}`} className="font-mono text-accent hover:underline">
              /verify/{ach.verificationCode}
            </Link>
          </div>
          <div className="text-sm font-semibold text-ink">{ach.titleVi}</div>
          {role === 'VERIFIER' && (
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <input
                type="text"
                value={notes[ach.id] || ''}
                onChange={(e) => setNotes((p) => ({ ...p, [ach.id]: e.target.value }))}
                placeholder={t('Ghi chú xác thực...', 'Verification note...')}
                className="field-input flex-1 text-xs"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => api.verifyAchievement(ach.id, notes[ach.id] || ''),
                    t(`Đã ký xác thực ${ach.verificationCode}.`, `Verified ${ach.verificationCode}.`),
                  )
                }
                className="btn-primary shrink-0 py-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('Ký xác thực', 'Verify & sign')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => api.revokeAchievement(ach.id, notes[ach.id] || ''),
                    t(`Đã thu hồi ${ach.verificationCode}.`, `Revoked ${ach.verificationCode}.`),
                  )
                }
                className="btn-secondary shrink-0 border-danger/30 py-1.5 text-danger hover:bg-danger/10"
              >
                <ShieldOff className="h-3.5 w-3.5" />
                {t('Thu hồi', 'Revoke')}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
