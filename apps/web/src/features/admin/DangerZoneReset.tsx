import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';

export function DangerZoneReset({
  busy,
  runAction,
}: {
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="mt-8 rounded-xl border border-danger/30 bg-danger/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-danger">
            {t('Vùng nguy hiểm', 'Danger zone')}
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {t(
              'Khôi phục bộ dữ liệu mặc định. Mọi chỉnh sửa thủ công sẽ bị ghi đè.',
              'Restore default seed data. Any manual edits will be overwritten.',
            )}
          </p>
        </div>

        {!confirmOpen ? (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn-secondary border-danger/40 text-danger hover:bg-danger/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t('Khôi phục dữ liệu mặc định', 'Reset to defaults')}
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                await runAction(
                  () => api.resetDemo(),
                  t('Đã khôi phục dữ liệu mặc định.', 'Default data restored.'),
                );
                setConfirmOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-danger px-3.5 py-2 text-xs font-medium text-white hover:opacity-90"
            >
              {t('Xác nhận ghi đè', 'Confirm reset')}
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="btn-secondary py-2"
            >
              {t('Hủy', 'Cancel')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
