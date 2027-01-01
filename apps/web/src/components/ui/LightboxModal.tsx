import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../../lib/i18n';

export function LightboxModal({
  open,
  title,
  subtitle,
  images,
  onClose,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  images: string[];
  onClose: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <h3 className="text-base font-semibold text-ink sm:text-lg">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:bg-subtle hover:text-ink"
            aria-label={t('Đóng', 'Close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {images.map((imgUrl, idx) => (
            <figure
              key={imgUrl}
              className="overflow-hidden rounded-xl border border-line bg-white p-2"
            >
              <img
                src={imgUrl}
                alt={`${title} — ${t(`Trang ${idx + 1}`, `Page ${idx + 1}`)}`}
                className="h-auto w-full rounded-lg"
              />
              <figcaption className="mt-2 px-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                {t(`Trang ${idx + 1}`, `Page ${idx + 1}`)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
