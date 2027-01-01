import { useState } from 'react';
import { ChevronDown, ChevronUp, KeyRound } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { CopyButton } from '../../components/ui/CopyButton';
import type { VerificationResponse } from '../../types/portfolio';

export function CryptoProofAccordion({ record }: { record: VerificationResponse }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="border-t border-line pt-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
      >
        <KeyRound className="h-3.5 w-3.5" />
        {t(
          'Chi tiết kỹ thuật mật mã (SHA-256 & Ed25519)',
          'Cryptographic technical details (SHA-256 & Ed25519)',
        )}
        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <div className="mt-4 space-y-4 rounded-lg border border-line bg-subtle/50 p-4 text-xs">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                SHA-256 ({record.cryptography.algorithm})
              </span>
              <CopyButton value={record.achievement.evidenceSha256} label="Copy" className="text-accent hover:underline" />
            </div>
            <div className="break-all rounded-md border border-line bg-surface px-2.5 py-2 font-mono text-[11px] text-ink">
              {record.achievement.evidenceSha256}
            </div>
          </div>

          {record.achievement.signatureEd25519 && (
            <div>
              <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-faint">
                Ed25519 Signature (Key {record.cryptography.publicKeyFingerprint})
              </div>
              <div className="break-all rounded-md border border-line bg-surface px-2.5 py-2 font-mono text-[11px] text-muted">
                {record.achievement.signatureEd25519}
              </div>
            </div>
          )}

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                Public Key (PEM)
              </span>
              <CopyButton value={record.cryptography.publicKeyPem} label="Copy PEM" className="text-accent hover:underline" />
            </div>
            <pre className="overflow-x-auto rounded-md border border-line bg-surface p-2.5 font-mono text-[11px] text-ink">
              {record.cryptography.publicKeyPem}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
