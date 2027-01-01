import React, { useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { api, sha256FileBrowser } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { TamperCheckResponse, VerificationResponse } from '../../types/portfolio';

export function TamperCheckCard({ record }: { record: VerificationResponse }) {
  const { t } = useI18n();
  const [result, setResult] = useState<TamperCheckResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runCheck = async (file: File) => {
    setChecking(true);
    setError(null);
    try {
      const code = record.achievement.verificationCode;
      if (typeof window !== 'undefined' && window.crypto?.subtle) {
        const localSha = await sha256FileBrowser(file);
        setResult(await api.checkHash(code, localSha));
      } else {
        setResult(await api.checkFile(code, file));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setChecking(false);
    }
  };

  const handleTestOriginal = async () => {
    if (!record.achievement.evidenceFilePath) return;
    setChecking(true);
    setError(null);
    try {
      const resp = await fetch(record.achievement.evidenceFilePath);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      await runCheck(new File([blob], 'original-file', { type: blob.type || 'image/jpeg' }));
    } catch (err) {
      setError((err as Error).message);
      setChecking(false);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) runCheck(file);
      }}
      className={`rounded-xl border p-5 transition-colors sm:p-6 ${
        dragActive ? 'border-accent bg-accent/5' : 'border-line bg-subtle/30'
      }`}
    >
      <h3 className="text-sm font-semibold text-ink">
        {t('Kiểm tra toàn vẹn tệp', 'Check file integrity')}
      </h3>
      <p className="mt-1 text-sm text-muted">
        {t(
          'Kéo-thả hoặc chọn tệp ảnh/PDF để đối chiếu xem tệp có khớp với bản gốc đã lưu hay không.',
          'Drop or select an image/PDF file to verify it matches the recorded original.',
        )}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <label className="btn-primary">
          <Upload className="h-3.5 w-3.5" />
          {checking ? t('Đang kiểm tra...', 'Checking...') : t('Chọn tệp đối chiếu', 'Select file')}
          <input
            type="file"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const file = e.target.files?.[0];
              if (file) runCheck(file);
              e.target.value = '';
            }}
            className="sr-only"
          />
        </label>

        {record.achievement.evidenceFilePath && (
          <button
            type="button"
            disabled={checking}
            onClick={handleTestOriginal}
            className="btn-secondary"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-verified" />
            {t('Kiểm thử bằng tệp gốc', 'Test with original file')}
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
          {error}
        </div>
      )}

      {result && (
        <div
          role="status"
          className={`mt-4 rounded-lg border p-4 text-sm ${
            result.matched
              ? 'border-verified/30 bg-verified/10 text-ink'
              : 'border-danger/30 bg-danger/10 text-danger'
          }`}
        >
          <div className="font-medium">
            {result.matched
              ? t('Tệp nguyên vẹn — khớp 100% với bản gốc.', 'Intact — 100% match with the recorded original.')
              : t('Cảnh báo: Tệp không khớp với bản gốc.', 'Warning: File does not match the recorded original.')}
          </div>
          <div className="mt-2 break-all font-mono text-[11px] opacity-80">
            Expected: {result.expectedHash}
            <br />
            Actual:&nbsp;&nbsp; {result.actualHash}
          </div>
        </div>
      )}
    </div>
  );
}
