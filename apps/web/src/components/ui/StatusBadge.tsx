import { CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import type { ProjectStatus, VerificationStatus } from '../../types/portfolio';

type BadgeStatus = VerificationStatus | ProjectStatus;

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const { t } = useI18n();

  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-verified/30 bg-verified/10 px-2.5 py-0.5 text-[11px] font-medium text-verified">
        <CheckCircle2 className="h-3 w-3" />
        {t('Đã xác thực', 'Verified')}
      </span>
    );
  }
  if (status === 'PENDING') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 text-[11px] font-medium text-amber">
        <Clock className="h-3 w-3" />
        {t('Đang chờ', 'Pending')}
      </span>
    );
  }
  if (status === 'REVOKED') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-danger/30 bg-danger/10 px-2.5 py-0.5 text-[11px] font-medium text-danger">
        <ShieldAlert className="h-3 w-3" />
        {t('Đã thu hồi', 'Revoked')}
      </span>
    );
  }
  if (status === 'COMPLETED') {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full border border-verified/30 bg-verified/10 px-2.5 py-0.5 text-[11px] font-medium text-verified">
        {t('Đã triển khai', 'Shipped')}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 text-[11px] font-medium text-amber">
      {t('Đang phát triển', 'In progress')}
    </span>
  );
}
