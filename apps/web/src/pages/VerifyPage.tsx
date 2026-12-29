import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileSearch,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { api, sha256FileBrowser } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { PlateFrame, TopTokenBar } from '../components/PlateFurniture';
import type {
  HealthPayload,
  TamperCheckResponse,
  VerificationResponse,
  VerificationStatus,
} from '../types/portfolio';

interface AvailableCodeChip {
  code: string;
  status: VerificationStatus;
}

const FALLBACK_CODES: AvailableCodeChip[] = [
  { code: 'UTE-VNPT-2026-01', status: 'VERIFIED' },
  { code: 'UTE-SCHOLAR-2025-01', status: 'VERIFIED' },
  { code: 'UTE-COMM-2025-01', status: 'PENDING' },
];

export function VerifyPage() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const navigate = useNavigate();
  const { lang, t } = useI18n();

  const [lookupInput, setLookupInput] = useState(
    routeCode || 'UTE-VNPT-2026-01',
  );
  const [availableCodes, setAvailableCodes] =
    useState<AvailableCodeChip[]>(FALLBACK_CODES);
  const [record, setRecord] = useState<VerificationResponse | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tamperResult, setTamperResult] = useState<TamperCheckResponse | null>(
    null,
  );
  const [tamperMethod, setTamperMethod] = useState<'browser' | 'server' | null>(
    null,
  );
  const [checkingFile, setCheckingFile] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showPublicKey, setShowPublicKey] = useState(false);
  const [copiedPem, setCopiedPem] = useState(false);

  const activeCode = routeCode || 'UTE-VNPT-2026-01';

  useEffect(() => {
    api
      .getPortfolio()
      .then((portfolio) => {
        if (portfolio.achievements.length > 0) {
          setAvailableCodes(
            portfolio.achievements.map((a) => ({
              code: a.verificationCode,
              status: a.verificationStatus,
            })),
          );
        }
      })
      .catch(() => {
        // Keep fallback sample codes
      });
  }, []);

  useEffect(() => {
    setLookupInput(activeCode);
    setTamperResult(null);
    setTamperMethod(null);
    setLoading(true);
    setError(null);
    Promise.all([
      api.getVerification(activeCode),
      api.getHealth().catch(() => null),
    ])
      .then(([res, h]) => {
        setRecord(res);
        setHealth(h);
      })
      .catch((err: Error) => {
        setRecord(null);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [activeCode]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (cleaned) {
      navigate(`/verify/${encodeURIComponent(cleaned)}`);
    }
  };

  const verifyFileObject = async (file: File) => {
    if (!record) return;
    setCheckingFile(true);
    setError(null);
    try {
      const code = record.achievement.verificationCode;
      if (typeof window !== 'undefined' && window.crypto?.subtle) {
        const localSha = await sha256FileBrowser(file);
        const res = await api.checkHash(code, localSha);
        setTamperMethod('browser');
        setTamperResult(res);
      } else {
        const res = await api.checkFile(code, file);
        setTamperMethod('server');
        setTamperResult(res);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCheckingFile(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await verifyFileObject(file);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await verifyFileObject(file);
    }
  };

  const handleSelfVerifyOfficialAsset = async () => {
    if (!record?.achievement.evidenceFilePath) return;
    setCheckingFile(true);
    setError(null);
    try {
      const resp = await fetch(record.achievement.evidenceFilePath);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const blob = await resp.blob();
      const file = new File([blob], 'official-evidence.jpg', {
        type: blob.type || 'image/jpeg',
      });
      await verifyFileObject(file);
    } catch (err) {
      setError((err as Error).message);
      setCheckingFile(false);
    }
  };

  const handleCopyPem = async () => {
    if (!record?.cryptography.publicKeyPem) return;
    try {
      await navigator.clipboard.writeText(record.cryptography.publicKeyPem);
      setCopiedPem(true);
      setTimeout(() => setCopiedPem(false), 2000);
    } catch {
      setShowPublicKey(true);
    }
  };

  const domainStr =
    record?.owner?.domain || health?.domain || 'phanvankhanh.id.vn';

  return (
    <div className="min-h-screen bg-transparent text-plate-ink">
      <TopTokenBar health={health} domain={domainStr} />

      <main className="mx-auto max-w-[1160px] px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-plate-hairline pb-5">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted hover:text-plate-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('QUAY LẠI HỒ SƠ CHÍNH', 'BACK TO DASHBOARD')}
            </Link>
            <h1 className="mt-2 text-2xl sm:text-4xl font-normal tracking-[-0.02em]">
              {t(
                'Cổng Xác thực Minh chứng & Chống làm giả',
                'Cryptographic Credential Verification',
              )}
            </h1>
          </div>

          <form
            onSubmit={handleLookupSubmit}
            className="flex w-full sm:w-auto items-stretch gap-2"
          >
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="UTE-VNPT-2026-01"
              aria-label={t('Mã xác thực', 'Verification code')}
              className="plate-input sm:w-56 font-mono text-xs uppercase"
            />
            <button type="submit" className="plate-btn-primary shrink-0 py-2">
              <FileSearch className="h-3.5 w-3.5" />
              {t('TRA CỨU', 'LOOKUP')}
            </button>
          </form>
        </div>

        {/* Dynamic achievement code chips from DB */}
        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-plate-muted">
          <span>{t('MÃ CÓ SẴN:', 'AVAILABLE CODES:')}</span>
          {availableCodes.map((chip) => (
            <Link
              key={chip.code}
              to={`/verify/${encodeURIComponent(chip.code)}`}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 transition-colors ${
                activeCode === chip.code
                  ? 'border-plate-ink bg-plate-ink text-plate-ground'
                  : 'border-plate-hairline text-plate-ink hover:border-plate-ink'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  chip.status === 'VERIFIED'
                    ? 'bg-plate-verified'
                    : chip.status === 'PENDING'
                      ? 'bg-plate-amber'
                      : 'bg-plate-vermilion'
                }`}
              />
              {chip.code}
            </Link>
          ))}
        </div>

        {loading && (
          <div className="mt-10 h-64 border border-plate-hairline bg-white/40 animate-pulse" />
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-8 border border-plate-vermilion bg-plate-warm p-6 text-sm text-plate-vermilion"
          >
            {error}
          </div>
        )}

        {!loading && record && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left 8 cols: Certificate Details + Cryptographic Proof */}
            <div className="lg:col-span-8 space-y-6">
              <PlateFrame>
                <div className="border border-plate-hairline p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-plate-hairline pb-4">
                    <div
                      className={`inline-flex items-center gap-2 border px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] ${
                        record.cryptography.signatureValid
                          ? 'border-plate-verified text-plate-verified bg-plate-cool/70'
                          : record.achievement.verificationStatus === 'PENDING'
                            ? 'border-plate-amber text-plate-amber bg-plate-warm/70'
                            : 'border-plate-vermilion text-plate-vermilion'
                      }`}
                    >
                      {record.cryptography.signatureValid ? (
                        <ShieldCheck className="h-4 w-4" />
                      ) : record.achievement.verificationStatus === 'PENDING' ? (
                        <Clock className="h-4 w-4" />
                      ) : (
                        <ShieldAlert className="h-4 w-4" />
                      )}
                      {record.cryptography.signatureValid
                        ? t('CHỮ KÝ ED25519 HỢP LỆ', 'VALID ED25519 SIGNATURE')
                        : record.achievement.verificationStatus === 'PENDING'
                          ? t(
                              'CHỜ NGƯỜI XÁC THỰC KÝ DUYỆT',
                              'PENDING VERIFICATION',
                            )
                          : t('KHÔNG HỢP LỆ / ĐÃ THU HỒI', 'INVALID / REVOKED')}
                    </div>

                    <span className="font-mono text-xs text-plate-muted tabular-nums-strict">
                      {record.achievement.verificationCode}
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-medium text-plate-ink">
                    {lang === 'vi'
                      ? record.achievement.titleVi
                      : record.achievement.titleEn}
                  </h2>

                  <p className="mt-2 text-sm font-medium text-plate-muted">
                    {lang === 'vi'
                      ? record.achievement.issuerVi
                      : record.achievement.issuerEn}{' '}
                    · {record.achievement.issueDate}
                  </p>

                  <p className="mt-4 text-[15px] leading-relaxed text-plate-ink/90">
                    {lang === 'vi'
                      ? record.achievement.descriptionVi
                      : record.achievement.descriptionEn}
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-plate-hairline pt-5 sm:grid-cols-2 text-sm">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-plate-muted">
                        {t('CHỦ SỞ HỮU HỒ SƠ', 'CREDENTIAL HOLDER')}
                      </dt>
                      <dd className="mt-1 font-medium text-plate-ink">
                        {record.owner?.fullName} ({record.owner?.cohort})
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-plate-muted">
                        {t('NGƯỜI XÁC THỰC', 'VERIFIED BY')}
                      </dt>
                      <dd className="mt-1 font-medium text-plate-ink">
                        {record.achievement.verifiedBy
                          ? `${record.achievement.verifiedBy.name}${record.achievement.verifiedBy.organization ? ` · ${record.achievement.verifiedBy.organization}` : ''}`
                          : t(
                              'Chưa duyệt (đăng nhập /admin bằng tài khoản Verifier để ký)',
                              'Awaiting Verifier signature',
                            )}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-plate-muted">
                        SHA-256 FINGERPRINT ({record.cryptography.algorithm})
                      </dt>
                      <dd className="mt-1 break-all font-mono text-xs text-plate-ink bg-plate-ground border border-plate-hairline px-3 py-2">
                        {record.achievement.evidenceSha256}
                      </dd>
                    </div>
                    {record.achievement.signatureEd25519 && (
                      <div className="sm:col-span-2">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-plate-muted">
                          ED25519 SIGNATURE (BASE64 · KEY{' '}
                          {record.cryptography.publicKeyFingerprint})
                        </dt>
                        <dd className="mt-1 break-all font-mono text-[11px] text-plate-muted bg-plate-ground border border-plate-hairline px-3 py-2">
                          {record.achievement.signatureEd25519}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Ed25519 Public Key PEM disclosure + copy */}
                  <div className="mt-5 border-t border-dashed border-plate-hairline pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-expanded={showPublicKey}
                        onClick={() => setShowPublicKey((v) => !v)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-plate-ink underline"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        {showPublicKey
                          ? t('ẨN KHÓA CÔNG KHAI PEM', 'HIDE PUBLIC KEY PEM')
                          : t(
                              'XEM KHÓA CÔNG KHAI ED25519 (PEM)',
                              'VIEW ED25519 PUBLIC KEY (PEM)',
                            )}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyPem}
                        className="inline-flex items-center gap-1.5 border border-plate-hairline px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-plate-ink hover:border-plate-ink"
                      >
                        {copiedPem ? (
                          <Check className="h-3 w-3 text-plate-verified" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedPem
                          ? t('ĐÃ SAO CHÉP PEM', 'COPIED PEM')
                          : t('SAO CHÉP PEM', 'COPY PEM')}
                      </button>
                    </div>
                    {showPublicKey && (
                      <pre className="mt-3 overflow-x-auto border border-plate-hairline bg-plate-ground p-3 font-mono text-[11px] text-plate-ink">
                        {record.cryptography.publicKeyPem}
                      </pre>
                    )}
                  </div>
                </div>
              </PlateFrame>

              {/* Interactive Tamper Check with Drag & Drop + HTTP fallback */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`border p-6 transition-colors ${
                  dragActive
                    ? 'border-plate-ink bg-plate-seal/35'
                    : 'border-plate-ink bg-transparent'
                }`}
              >
                <h3 className="text-lg font-medium text-plate-ink">
                  {t(
                    'Kiểm tra Toàn vẹn Tệp Minh chứng (Tamper Check)',
                    'File Integrity & Tamper Check',
                  )}
                </h3>
                <p className="mt-1.5 text-sm text-plate-muted leading-relaxed">
                  {t(
                    'Kéo-thả hoặc chọn bất kỳ tệp ảnh/PDF nào để tính SHA-256 (Web Crypto API trên trình duyệt, tự động dự phòng qua máy chủ nếu truy cập HTTP) và đối chiếu với bản băm đã ký. Chỉ cần sửa 1 byte sẽ báo TAMPERED.',
                    'Drag-and-drop or select any image/PDF to hash via Web Crypto API (with automatic server fallback over plain HTTP) and compare against the signed SHA-256 digest. Altering a single byte triggers TAMPERED.',
                  )}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="plate-btn-primary cursor-pointer py-2.5">
                    <Upload className="h-3.5 w-3.5" />
                    {checkingFile
                      ? t('ĐANG TÍNH SHA-256...', 'HASHING...')
                      : t('CHỌN HOẶC THẢ TỆP', 'SELECT OR DROP FILE')}
                    <input
                      type="file"
                      onChange={handleFileSelected}
                      className="sr-only"
                    />
                  </label>

                  {record.achievement.evidenceFilePath && (
                    <button
                      type="button"
                      onClick={handleSelfVerifyOfficialAsset}
                      disabled={checkingFile}
                      className="plate-btn-secondary py-2.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-plate-verified" />
                      {t(
                        'KIỂM THỬ VỚI ẢNH GỐC VNPT',
                        'TEST AGAINST OFFICIAL VNPT SCAN',
                      )}
                    </button>
                  )}
                </div>

                {tamperResult && (
                  <div
                    role="status"
                    className={`mt-5 border p-4 text-sm ${
                      tamperResult.matched
                        ? 'border-plate-verified bg-plate-cool/70 text-plate-ink'
                        : 'border-plate-vermilion bg-plate-warm text-plate-vermilion'
                    }`}
                  >
                    <div className="font-mono text-xs uppercase tracking-[0.12em] font-medium">
                      {tamperResult.matched
                        ? t(
                            'KẾT QUẢ: INTACT — TỆP NGUYÊN VẸN 100%, KHỚP MÃ BĂM ĐÃ KÝ',
                            'VERDICT: INTACT — 100% MATCH WITH SIGNED DIGEST',
                          )
                        : t(
                            'CẢNH BÁO: TAMPERED — TỆP KHÔNG KHỚP HOẶC ĐÃ BỊ CHỈNH SỬA',
                            'WARNING: TAMPERED — FILE HASH DOES NOT MATCH',
                          )}
                    </div>
                    <div className="mt-2 font-mono text-[11px] break-all">
                      Expected: {tamperResult.expectedHash}
                      <br />
                      Actual:&nbsp;&nbsp; {tamperResult.actualHash}
                    </div>
                    {tamperMethod && (
                      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-plate-muted">
                        {tamperMethod === 'browser'
                          ? t(
                              'Phương thức: Web Crypto API (tính cục bộ trên trình duyệt)',
                              'Method: Web Crypto API (local browser hashing)',
                            )
                          : t(
                              'Phương thức: Máy chủ đối chiếu trực tiếp (/check-file)',
                              'Method: Server-side hash check (/check-file)',
                            )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right 4 cols: Scannable QR & Original Scan Preview */}
            <div className="lg:col-span-4 space-y-6">
              <div className="border border-plate-hairline p-6 text-center">
                <img
                  src={record.cryptography.qrDataUrl}
                  alt={
                    lang === 'vi'
                      ? `Mã QR xác thực ${record.achievement.verificationCode}`
                      : `Verification QR code for ${record.achievement.verificationCode}`
                  }
                  className="mx-auto h-48 w-48 border border-plate-hairline p-2 bg-plate-ground"
                />
                <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink">
                  {t('MÃ QR ĐỐI CHIẾU CÔNG KHAI', 'PUBLIC VERIFICATION QR')}
                </div>
                <p className="mt-1 break-all font-mono text-[11px] text-plate-muted">
                  {record.cryptography.verifyUrl}
                </p>
              </div>

              {record.achievement.evidenceGallery.length > 0 && (
                <div className="border border-plate-hairline p-4 space-y-3">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink">
                    {t(
                      'ẢNH SCAN MINH CHỨNG ĐÍNH KÈM',
                      'ATTACHED EVIDENCE SCANS',
                    )}
                  </div>
                  {record.achievement.evidenceGallery.map((imgUrl, idx) => (
                    <a
                      key={imgUrl}
                      href={imgUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block border border-plate-hairline p-1 bg-white"
                    >
                      <img
                        src={imgUrl}
                        alt={
                          lang === 'vi'
                            ? `Minh chứng trang ${idx + 1}`
                            : `Evidence scan page ${idx + 1}`
                        }
                        className="w-full h-auto"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
