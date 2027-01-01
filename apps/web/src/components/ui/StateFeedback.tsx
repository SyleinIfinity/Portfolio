import { useI18n } from '../../lib/i18n';

export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10 xl:px-14 space-y-5">
      <div className="h-8 w-52 rounded-lg bg-subtle animate-pulse" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="h-36 rounded-xl bg-subtle animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="w-full px-4 py-20 text-center sm:px-6 lg:px-10 xl:px-14">
      <h2 className="text-lg font-semibold text-ink">
        {t('Không tải được dữ liệu', 'Unable to load data')}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        {message ||
          t(
            'Đã xảy ra lỗi tạm thời khi kết nối máy chủ. Vui lòng thử lại.',
            'A temporary connection error occurred. Please try again.',
          )}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-5">
          {t('Thử lại', 'Retry')}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line py-12 text-center text-sm text-muted">
      {text}
    </div>
  );
}
