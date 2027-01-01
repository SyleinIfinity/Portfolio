import { CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import type { AuditLogItem } from '../../types/portfolio';

export function AuditLogTable({ logs }: { logs: AuditLogItem[] }) {
  const { lang, t } = useI18n();

  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-subtle text-[11px] font-medium text-faint">
          <tr>
            <th className="px-4 py-2.5">{t('Thời gian', 'Time')}</th>
            <th className="px-4 py-2.5">{t('Tài khoản', 'Actor')}</th>
            <th className="px-4 py-2.5">{t('Hành động', 'Action')}</th>
            <th className="px-4 py-2.5">{t('Chi tiết', 'Summary')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {logs.map((log) => (
            <tr key={log.id}>
              <td className="whitespace-nowrap px-4 py-2.5 font-mono text-faint tabular-nums-strict">
                {new Date(log.createdAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 text-muted">{log.actorEmail}</td>
              <td className="whitespace-nowrap px-4 py-2.5">
                <span className="inline-flex items-center gap-1 rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[10px]">
                  <CheckCircle2 className="h-3 w-3 text-verified" />
                  {log.action}
                </span>
              </td>
              <td className="px-4 py-2.5 text-ink">{log.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
