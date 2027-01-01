import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useI18n } from '../../lib/i18n';

export function CopyButton({
  value,
  label,
  className = '',
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(value).catch(() => null);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${className}`}
      title={t('Sao chép', 'Copy')}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-verified shrink-0" />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0" />
      )}
      {label && <span>{copied ? t('Đã sao chép', 'Copied') : label}</span>}
    </button>
  );
}
