import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { usePortfolio } from '../lib/portfolio-context';
import { FullContainer, HatchedDivider } from '../components/layout/Layout';
import { StatusBadge } from '../components/ui/StatusBadge';
import { PageSkeleton } from '../components/ui/StateFeedback';
import { CryptoProofAccordion } from '../features/verify/CryptoProofAccordion';
import { TamperCheckCard } from '../features/verify/TamperCheckCard';
import type { VerificationResponse } from '../types/portfolio';

export function VerifyPage() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const navigate = useNavigate();
  const { lang, t } = useI18n();
  const { data: portfolio } = usePortfolio();

  const codes =
    portfolio?.achievements?.map((a) => ({
      code: a.verificationCode,
      status: a.verificationStatus,
    })) || [];

  const activeCode = routeCode || codes[0]?.code || '';
  const [input, setInput] = useState(activeCode);
  const [record, setRecord] = useState<VerificationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCode) return;
    setInput(activeCode);
    setLoading(true);
    setError(null);
    api
      .getVerification(activeCode)
      .then(setRecord)
      .catch((err: Error) => {
        setRecord(null);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [activeCode]);

  const onLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (cleaned) navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="w-full">
      <FullContainer className="py-7">
        <Link
          to="/#journey"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t('Quay lại chứng chỉ', 'Back to credentials')}
        </Link>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t('Xác thực chứng chỉ', 'Verify Credential')}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {t(
                'Tra cứu trạng thái và kiểm tra tính toàn vẹn của minh chứng.',
                'Look up credential status and verify attached file integrity.',
              )}
            </p>
          </div>
          <form onSubmit={onLookup} className="flex w-full items-center gap-2 sm:w-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('Nhập mã xác thực...', 'Enter code...')}
              className="field-input font-mono text-xs uppercase sm:w-52"
            />
            <button type="submit" className="btn-primary shrink-0 py-2">
              <Search className="h-3.5 w-3.5" />
              {t('Tra cứu', 'Lookup')}
            </button>
          </form>
        </div>

        {codes.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {codes.map((chip) => (
              <Link
                key={chip.code}
                to={`/verify/${encodeURIComponent(chip.code)}`}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  activeCode === chip.code
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line bg-subtle text-muted hover:text-ink'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    chip.status === 'VERIFIED' ? 'bg-verified' : chip.status === 'PENDING' ? 'bg-amber' : 'bg-danger'
                  }`}
                />
                {chip.code}
              </Link>
            ))}
          </div>
        )}
      </FullContainer>

      <HatchedDivider />

      <FullContainer className="py-7">
        {loading && <PageSkeleton cards={2} />}
        {!loading && error && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-5 text-sm text-danger">
            {error}
          </div>
        )}
        {!loading && record && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge
                    status={record.cryptography.signatureValid ? 'VERIFIED' : record.achievement.verificationStatus}
                  />
                  <span className="font-mono text-xs text-faint">{record.achievement.verificationCode}</span>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-ink">
                    {lang === 'vi' ? record.achievement.titleVi : record.achievement.titleEn}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {lang === 'vi' ? record.achievement.issuerVi : record.achievement.issuerEn} · {record.achievement.issueDate}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-ink/90">
                  {lang === 'vi' ? record.achievement.descriptionVi : record.achievement.descriptionEn}
                </p>
                <dl className="grid grid-cols-1 gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-faint">{t('Chủ sở hữu', 'Holder')}</dt>
                    <dd className="mt-0.5 font-medium text-ink">{record.owner?.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-faint">{t('Đơn vị xác thực', 'Verified by')}</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {record.achievement.verifiedBy?.name || t('Chưa được xác thực', 'Not yet verified')}
                    </dd>
                  </div>
                </dl>
                <CryptoProofAccordion record={record} />
              </div>

              <TamperCheckCard record={record} />
            </div>

            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-xl border border-line bg-subtle/40 p-5 text-center">
                <div className="mx-auto inline-block rounded-xl border border-line bg-white p-2.5">
                  <img src={record.cryptography.qrDataUrl} alt={record.achievement.verificationCode} className="h-40 w-40" />
                </div>
                <div className="mt-3 text-xs font-medium text-ink">{t('Quét mã để đối chiếu', 'Scan to verify')}</div>
                <p className="mt-1 break-all font-mono text-[10px] text-faint">{record.cryptography.verifyUrl}</p>
              </div>
              {record.achievement.evidenceGallery.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-line bg-subtle/40 p-4">
                  <div className="text-xs font-medium text-ink">{t('Tài liệu đính kèm', 'Attached documents')}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {record.achievement.evidenceGallery.map((imgUrl, idx) => (
                      <a key={imgUrl} href={imgUrl} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border border-line bg-white p-1">
                        <img src={imgUrl} alt={t(`Trang ${idx + 1}`, `Page ${idx + 1}`)} className="h-28 w-full rounded object-cover object-top" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </FullContainer>
    </div>
  );
}
