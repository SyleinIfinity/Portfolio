import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { api, getCvDownloadUrl, staticDemo } from '../lib/api';
import { useI18n } from '../lib/i18n';
import {
  PlateFrame,
  RegistrationRule,
  TopTokenBar,
  VerificationSealStamp,
} from '../components/PlateFurniture';
import type {
  Achievement,
  DigitalDomain,
  HealthPayload,
  PortfolioPayload,
} from '../types/portfolio';

const COMPACT_RADAR_LABELS: Record<DigitalDomain, { vi: string; en: string }> = {
  DATA_INFO: { vi: 'D1 Dữ liệu', en: 'D1 Data' },
  COMM_COLLAB: { vi: 'D2 Hợp tác', en: 'D2 Collab' },
  DIGITAL_CONTENT: { vi: 'D3 Nội dung', en: 'D3 Content' },
  SAFETY: { vi: 'D4 An toàn', en: 'D4 Safety' },
  PROBLEM_SOLVING: { vi: 'D5 Giải quyết', en: 'D5 Systems' },
  AI_APPLICATION: { vi: 'D6 AI', en: 'D6 AI' },
};

export function DashboardPage() {
  const { lang, t } = useI18n();
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<DigitalDomain | null>(
    null,
  );
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(
    null,
  );
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [activeEvidence, setActiveEvidence] = useState<Achievement | null>(
    null,
  );

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([api.getPortfolio(), api.getHealth().catch(() => null)])
      .then(([portfolioRes, healthRes]) => {
        if (!mounted) return;
        setData(portfolioRes);
        setHealth(healthRes);
        setError(null);
      })
      .catch((err: Error) => {
        if (!mounted) return;
        setError(err.message || 'Không thể tải dữ liệu hồ sơ từ máy chủ API.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!activeEvidence) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEvidence(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeEvidence]);

  const filteredSkills = useMemo(() => {
    if (!data) return [];
    if (!selectedDomain) return data.skills;
    return data.skills.filter((s) => s.digitalDomain === selectedDomain);
  }, [data, selectedDomain]);

  const filteredProjects = useMemo(() => {
    if (!data) return [];
    if (!selectedDomain) return data.projects;
    return data.projects.filter((p) =>
      p.digitalDomains.includes(selectedDomain),
    );
  }, [data, selectedDomain]);

  const experiencesByYear = useMemo(() => {
    if (!data) return [];
    const grouped = new Map<number, typeof data.experiences>();
    for (const exp of data.experiences) {
      const list = grouped.get(exp.year) || [];
      list.push(exp);
      grouped.set(exp.year, list);
    }
    return Array.from(grouped.entries()).sort((a, b) => b[0] - a[0]);
  }, [data]);

  const activeDomainMeta = useMemo(
    () =>
      data?.digitalCompetenceRadar.find((d) => d.domain === selectedDomain) ||
      null,
    [data, selectedDomain],
  );

  const radarData = useMemo(() => {
    if (!data) return [];
    return data.digitalCompetenceRadar.map((item) => ({
      domain: item.domain,
      label:
        lang === 'vi'
          ? COMPACT_RADAR_LABELS[item.domain].vi
          : COMPACT_RADAR_LABELS[item.domain].en,
      fullLabel: lang === 'vi' ? item.labelVi : item.labelEn,
      score: item.score,
      fullMark: 100,
    }));
  }, [data, lang]);

  const domainStr =
    data?.profile?.domain || health?.domain || 'phanvankhanh.id.vn';

  return (
    <div className="min-h-screen bg-transparent text-plate-ink">
      <a
        href="#m1-profile"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-plate-ink focus:bg-plate-ground focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:text-plate-ink"
      >
        {t('Chuyển nhanh đến nội dung chính', 'Skip to main content')}
      </a>
      <TopTokenBar health={health} domain={domainStr} />

      {loading && (
        <main className="mx-auto max-w-[1360px] px-4 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="h-20 w-4/5 bg-plate-hairline/40 animate-pulse" />
              <div className="h-24 w-full bg-plate-hairline/30 animate-pulse" />
              <div className="flex gap-4">
                <div className="h-12 w-44 bg-plate-hairline/50 animate-pulse" />
                <div className="h-12 w-44 bg-plate-hairline/30 animate-pulse" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[4/4.2] w-full bg-plate-hairline/40 animate-pulse" />
            </div>
          </div>
        </main>
      )}

      {!loading && error && (
        <main className="mx-auto max-w-[780px] px-4 py-20 sm:px-8">
          <div className="border border-plate-vermilion/60 bg-plate-warm p-8">
            <h1 className="text-2xl font-medium text-plate-ink">
              {t(
                'Không kết nối được tới máy chủ hồ sơ',
                'Unable to reach e-Portfolio API',
              )}
            </h1>
            <p className="mt-3 text-sm text-plate-muted leading-relaxed">
              {error}
            </p>
            <p className="mt-4 font-mono text-xs text-plate-muted">
              {t(
                'Khắc phục: Kiểm tra biến VITE_API_BASE_URL hoặc khởi chạy backend NestJS + PostgreSQL bằng lệnh `docker compose up --build`.',
                'Recovery: Check VITE_API_BASE_URL or start NestJS + PostgreSQL with `docker compose up --build`.',
              )}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="plate-btn-primary mt-6"
            >
              {t('THỬ TẢI LẠI', 'RETRY')}
            </button>
          </div>
        </main>
      )}

      {!loading && data && (
        <main className="mx-auto max-w-[1360px] px-4 pb-24 sm:px-8">
          {/* M1 — HERO PLATE SPREAD */}
          <section
            id="m1-profile"
            aria-label="M1 Giới thiệu và Định danh số"
            className="pt-8 pb-10 sm:pt-12 sm:pb-12 border-b border-plate-hairline"
          >
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <h1 className="text-[clamp(2.65rem,6vw,5.4rem)] font-normal leading-[0.98] tracking-[-0.03em] text-plate-ink text-balance">
                  {data.profile.fullName}
                </h1>

                <p className="mt-5 text-lg sm:text-xl font-normal text-plate-ink/90 max-w-[58ch] leading-snug">
                  {lang === 'vi'
                    ? `${data.profile.roleTitleVi} — ${data.profile.majorVi} (${data.profile.cohort}), ${data.profile.universityVi}.`
                    : `${data.profile.roleTitleEn} — ${data.profile.majorEn} (${data.profile.cohort}), ${data.profile.universityEn}.`}
                </p>

                <p className="mt-4 text-[15px] sm:text-[16px] text-plate-muted max-w-[64ch] leading-relaxed">
                  {lang === 'vi' ? data.profile.bioVi : data.profile.bioEn}
                </p>

                <p className="mt-3 text-[15px] text-plate-ink/85 max-w-[64ch] leading-relaxed">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted mr-2">
                    {t('MỤC TIÊU:', 'GOAL:')}
                  </span>
                  {lang === 'vi'
                    ? data.profile.careerGoalVi
                    : data.profile.careerGoalEn}
                </p>

                {/* Primary Actions + Dot-Matrix Void */}
                <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      id="primary-cv-cta"
                      href={getCvDownloadUrl(lang)}
                      download
                      className="plate-btn-primary"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {t('TẢI CV ĐỘNG (PDF)', 'DOWNLOAD CV (PDF)')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      to="/verify/UTE-VNPT-2026-01"
                      className="plate-btn-secondary"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-plate-verified" />
                      {t('KIỂM CHỨNG MINH CHỨNG', 'VERIFY CREDENTIALS')}
                    </Link>
                  </div>

                  <div
                    aria-hidden="true"
                    className="hidden sm:block h-16 w-28 plate-dot-void shrink-0"
                  />
                </div>

                {/* Contact & Live Ops Telemetry Strip */}
                <div className="mt-8 border-t border-plate-hairline pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-plate-muted tabular-nums-strict">
                  <a
                    href={`mailto:${data.profile.email}`}
                    className="inline-flex items-center gap-1.5 text-plate-ink hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {data.profile.email}
                  </a>
                  <a
                    href={data.profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-plate-ink hover:underline"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    github.com/SyleinIfinity
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    https://{data.profile.domain}
                  </span>
                  {health && (
                    <span className="inline-flex items-center gap-1.5 text-plate-verified">
                      <Server className="h-3.5 w-3.5" />
                      DB:{health.db.toUpperCase()} · {health.dbLatencyMs}ms ·{' '}
                      {health.appVersion} · KEY:
                      {health.signingKeyFingerprint.slice(0, 8)}
                    </span>
                  )}
                </div>
              </div>

              {/* Right 5 cols: Untinted Portrait Plate (no extra white frame padding, tight crop, clear stamp placement) */}
              <div className="lg:col-span-5 lg:pl-6">
                <div className="mx-auto max-w-[420px] lg:max-w-none px-2 sm:px-0">
                  <PlateFrame>
                    <div className="relative border border-plate-hairline">
                      <img
                        src={data.profile.avatarUrl}
                        alt={
                          lang === 'vi'
                            ? `${data.profile.fullName} — ${data.profile.roleTitleVi}`
                            : `${data.profile.fullName} — ${data.profile.roleTitleEn}`
                        }
                        className="block w-full aspect-[4/4.05] object-cover object-[50%_22%]"
                      />
                      {/* Rotating circular verification seal overlapping bottom-left corner cleanly clear of crosshair */}
                      <div className="absolute -bottom-8 left-4 sm:-bottom-10 sm:-left-11 z-20">
                        <VerificationSealStamp domain={data.profile.domain} />
                      </div>
                    </div>
                  </PlateFrame>
                  <div className="mt-3 flex items-center justify-end gap-4 pl-28 sm:pl-24 font-mono text-[10px] uppercase tracking-[0.14em] text-plate-muted tabular-nums-strict">
                    <span>PLATE 01 · {data.profile.cohort}</span>
                    <span>MSSV {data.profile.studentId}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Up Hairline-Divided Credits Row (1px line icon + mono title + 2 concise lines — matching annual plate canon) */}
            <div className="mt-14 pt-7 border-t border-plate-hairline grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-3.5 lg:pr-5 lg:border-r lg:border-dashed lg:border-plate-hairline">
                <GraduationCap
                  strokeWidth={1.25}
                  className="mt-0.5 h-6 w-6 shrink-0 text-plate-ink/80"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink tabular-nums-strict">
                    {t('UTE · GPA 3.57 / 4.0', 'UTE · GPA 3.57 / 4.0')}
                  </div>
                  <p className="mt-1 text-sm text-plate-muted leading-snug">
                    {t(
                      'Học bổng Xuất sắc 2 học kỳ liên tiếp, Khoa Công nghệ số.',
                      'Excellent Scholarship for 2 consecutive semesters, UTE.',
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 lg:pr-5 lg:border-r lg:border-dashed lg:border-plate-hairline">
                <Award
                  strokeWidth={1.25}
                  className="mt-0.5 h-6 w-6 shrink-0 text-plate-vermilion"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink tabular-nums-strict">
                    {t('VNPT QUẢNG NGÃI · 9.5/10', 'VNPT QUANG NGAI · 9.5/10')}
                  </div>
                  <p className="mt-1 text-sm text-plate-muted leading-snug">
                    {t(
                      'Chính quyền số & OCR; kèm phiếu đánh giá dấu đỏ ký số.',
                      'Digital Government & OCR with signed red-stamp scan.',
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 lg:pr-5 lg:border-r lg:border-dashed lg:border-plate-hairline">
                <ShieldCheck
                  strokeWidth={1.25}
                  className="mt-0.5 h-6 w-6 shrink-0 text-plate-verified"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink tabular-nums-strict">
                    {t(
                      `ED25519 · ${data.meta.verifiedAchievements}/${data.meta.totalAchievements} ĐÃ KÝ`,
                      `ED25519 · ${data.meta.verifiedAchievements}/${data.meta.totalAchievements} SIGNED`,
                    )}
                  </div>
                  <p className="mt-1 text-sm text-plate-muted leading-snug">
                    {t(
                      'Chữ ký số công khai kèm kiểm tra toàn vẹn tệp SHA-256.',
                      'Public cryptographic signature & SHA-256 tamper check.',
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Users
                  strokeWidth={1.25}
                  className="mt-0.5 h-6 w-6 shrink-0 text-plate-ink/80"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink tabular-nums-strict">
                    {t(
                      `100/100 HĐCĐ · ${data.meta.totalProjects} DỰ ÁN`,
                      `100/100 COMMUNITY · ${data.meta.totalProjects} PROJECTS`,
                    )}
                  </div>
                  <p className="mt-1 text-sm text-plate-muted leading-snug">
                    {t(
                      'Team Leader đồ án, triển khai GCE/Docker & tiếng Anh ~90%.',
                      'Project Team Leader, GCE/Docker ops & ~90% English.',
                    )}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* M2 — EDUCATION TIMELINE */}
          <section
            id="m2-education"
            aria-label="M2 Học vấn"
            className="pt-16 pb-14 border-b border-plate-hairline"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-plate-hairline pb-4">
              <h2 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-plate-ink">
                {t(
                  'M2 — Học vấn & Chương trình Đào tạo',
                  'M2 — Education & Academic Track',
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                {t('DÒNG THỜI GIAN HỌC THUẬT', 'ACADEMIC TIMELINE')}
              </span>
            </div>

            <div className="mt-8 space-y-8">
              {data.education.map((edu) => (
                <div
                  key={edu.id}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="lg:col-span-3 font-mono text-xs uppercase tracking-[0.12em] text-plate-muted tabular-nums-strict">
                    <div className="text-plate-ink font-medium">
                      {edu.period}
                    </div>
                    {edu.gpa && (
                      <div className="mt-2 inline-block border border-plate-ink px-2.5 py-1 text-[11px] text-plate-ink">
                        GPA {edu.gpa}
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-9 border-l border-plate-hairline pl-6">
                    <h3 className="text-xl font-medium text-plate-ink">
                      {lang === 'vi' ? edu.institutionVi : edu.institutionEn}
                    </h3>
                    <p className="mt-1 text-base text-plate-muted">
                      {lang === 'vi' ? edu.programVi : edu.programEn}
                    </p>
                    <ul className="mt-4 space-y-2 text-[15px] text-plate-ink/90">
                      {(lang === 'vi' ? edu.highlightsVi : edu.highlightsEn).map(
                        (item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-plate-ink"
                            />
                            <span>{item}</span>
                          </li>
                        ),
                      )}
                    </ul>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {edu.courses.map((course) => (
                        <span
                          key={course}
                          className="border border-plate-hairline px-2.5 py-1 font-mono text-[11px] text-plate-muted"
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* M3 — SKILLS & 6 DIGITAL COMPETENCE DOMAINS (TT 02/2025) */}
          <section
            id="m3-skills"
            aria-label="M3 Kỹ năng và Năng lực số"
            className="pt-16 pb-14 border-b border-plate-hairline"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-plate-hairline pb-4">
              <h2 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-plate-ink">
                {t(
                  'M3 — Kỹ năng & 6 Miền Năng lực số',
                  'M3 — Skills & 6 Digital Competence Domains',
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                {t('THÔNG TƯ 02/2025/TT-BGDĐT', 'CIRCULAR 02/2025/TT-BGDDT')}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left 5 cols: Open Uncoated Radar Plate + 6 Domain Filter Buttons */}
              <div className="lg:col-span-5">
                <PlateFrame>
                  <div className="border border-plate-hairline p-5">
                    <div className="flex items-center justify-between border-b border-plate-hairline pb-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink">
                        {t('BIỂU ĐỒ 6 MIỀN NĂNG LỰC SỐ', '6-DOMAIN RADAR PLATE')}
                      </span>
                      {selectedDomain && (
                        <button
                          type="button"
                          onClick={() => setSelectedDomain(null)}
                          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-plate-vermilion hover:underline"
                        >
                          {t('XÓA LỌC', 'CLEAR')}
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="h-[280px] w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart
                          cx="50%"
                          cy="50%"
                          outerRadius="58%"
                          margin={{ top: 10, right: 32, bottom: 10, left: 32 }}
                          data={radarData}
                        >
                          <PolarGrid stroke="#C9C7C4" />
                          <PolarAngleAxis
                            dataKey="label"
                            tick={{
                              fill: '#16181A',
                              fontSize: 10.5,
                              fontFamily: 'JetBrains Mono, monospace',
                            }}
                          />
                          <PolarRadiusAxis
                            angle={30}
                            domain={[0, 100]}
                            tick={{ fill: '#555A60', fontSize: 10 }}
                          />
                          <Radar
                            name={t('Mức độ (%)', 'Score (%)')}
                            dataKey="score"
                            stroke="#16181A"
                            strokeWidth={1.75}
                            fill="#DCDDF3"
                            fillOpacity={0.82}
                            isAnimationActive={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#F5F4F6',
                              border: '1px solid #16181A',
                              borderRadius: 0,
                              fontFamily: 'JetBrains Mono, monospace',
                              fontSize: '12px',
                            }}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    <p className="mt-2 font-mono text-[11px] text-plate-muted">
                      {t(
                        'Chọn một miền để lọc chéo kỹ năng (M3) và dự án (M4) làm minh chứng:',
                        'Select a domain to cross-filter matching skills (M3) and projects (M4):',
                      )}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {data.digitalCompetenceRadar.map((item) => {
                        const isSelected = selectedDomain === item.domain;
                        return (
                          <button
                            key={item.domain}
                            type="button"
                            onClick={() =>
                              setSelectedDomain(
                                isSelected ? null : item.domain,
                              )
                            }
                            aria-pressed={isSelected}
                            className={`flex items-center justify-between border px-3 py-2 text-left transition-colors ${
                              isSelected
                                ? 'border-plate-ink bg-plate-ink text-plate-ground'
                                : 'border-plate-hairline bg-transparent text-plate-ink hover:border-plate-ink'
                            }`}
                          >
                            <span className="truncate pr-2 text-xs font-medium">
                              {item.code}.{' '}
                              {lang === 'vi' ? item.shortVi : item.shortEn}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums-strict shrink-0">
                              {item.score}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </PlateFrame>

                {/* Honest English Note */}
                <div className="mt-5 border-t border-b border-plate-hairline py-4">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink">
                    {t(
                      'NGOẠI NGỮ · TIẾNG ANH THỰC TẾ',
                      'LANGUAGE · PRACTICAL ENGLISH',
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-plate-muted leading-relaxed">
                    {lang === 'vi'
                      ? data.profile.englishNoteVi
                      : data.profile.englishNoteEn}
                  </p>
                </div>
              </div>

              {/* Right 7 cols: Hairline-divided Skill Ledger */}
              <div className="lg:col-span-7">
                {activeDomainMeta && (
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border border-plate-ink bg-plate-seal/55 px-4 py-2.5 text-sm">
                    <span>
                      <strong className="font-medium">
                        {activeDomainMeta.circularRef}:
                      </strong>{' '}
                      {lang === 'vi'
                        ? activeDomainMeta.labelVi
                        : activeDomainMeta.labelEn}
                    </span>
                    <span className="font-mono text-[11px] uppercase tabular-nums-strict">
                      {activeDomainMeta.skillCount} {t('KỸ NĂNG', 'SKILLS')} ·{' '}
                      {activeDomainMeta.projectCount} {t('DỰ ÁN', 'PROJECTS')}
                    </span>
                  </div>
                )}

                <div className="divide-y divide-plate-hairline border-t border-b border-plate-hairline">
                  {filteredSkills.map((skill) => (
                    <div
                      key={skill.id}
                      className="py-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-start"
                    >
                      <div className="sm:col-span-5">
                        <div className="text-[15px] font-medium text-plate-ink">
                          {skill.name}
                        </div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-plate-muted">
                          {skill.category} ·{' '}
                          {lang === 'vi'
                            ? skill.levelLabelVi
                            : skill.levelLabelEn}
                        </div>
                      </div>

                      <div className="sm:col-span-7">
                        <div className="flex items-center gap-3">
                          <div className="h-[6px] flex-1 bg-plate-hairline/55">
                            <div
                              className="h-full bg-plate-ink transition-all duration-300"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-plate-ink tabular-nums-strict w-9 text-right">
                            {skill.proficiency}%
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-plate-muted leading-relaxed">
                          {lang === 'vi'
                            ? skill.evidenceNoteVi
                            : skill.evidenceNoteEn}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* M4 — PROJECTS & PRODUCTS (Heading leads cleanly; metadata below; inline expandable Architecture) */}
          <section
            id="m4-projects"
            aria-label="M4 Dự án và Sản phẩm"
            className="pt-16 pb-14 border-b border-plate-hairline"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-plate-hairline pb-4">
              <h2 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-plate-ink">
                {t(
                  'M4 — Dự án & Sản phẩm Kỹ thuật',
                  'M4 — Projects & Shipped Systems',
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted tabular-nums-strict">
                {filteredProjects.length}/{data.projects.length}{' '}
                {t('DỰ ÁN HIỂN THỊ', 'PROJECTS SHOWN')}
              </span>
            </div>

            <div className="mt-8 divide-y divide-plate-hairline border-b border-plate-hairline">
              {filteredProjects.map((project) => {
                const isExpanded = expandedProjectId === project.id;
                return (
                  <article key={project.id} className="py-8 first:pt-2">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <div className="lg:col-span-4 space-y-3">
                        <h3 className="text-xl font-medium leading-snug text-plate-ink">
                          {lang === 'vi' ? project.titleVi : project.titleEn}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                          <span className="text-plate-muted tabular-nums-strict">
                            {project.period}
                          </span>
                          <span
                            className={`border px-2 py-0.5 text-[10px] ${
                              project.status === 'IN_PROGRESS'
                                ? 'border-plate-amber text-plate-amber'
                                : 'border-plate-verified text-plate-verified'
                            }`}
                          >
                            {project.status === 'IN_PROGRESS'
                              ? t('ĐANG KHỞI TẠO', 'IN PROGRESS')
                              : t('ĐÃ TRIỂN KHAI', 'SHIPPED')}
                          </span>
                        </div>

                        <p className="font-mono text-xs text-plate-muted">
                          {lang === 'vi' ? project.roleVi : project.roleEn}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="border border-plate-hairline px-2 py-0.5 font-mono text-[11px] text-plate-ink"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-plate-ink underline hover:text-plate-sealInk"
                            >
                              GitHub
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-plate-verified underline"
                            >
                              Live Demo
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedProjectId(
                                isExpanded ? null : project.id,
                              )
                            }
                            className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 text-plate-ink hover:bg-plate-ink hover:text-plate-ground transition-colors"
                          >
                            <Layers className="h-3 w-3" />
                            {t('KIẾN TRÚC & BA', 'ARCHITECTURE')}
                            {isExpanded ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="lg:col-span-8 lg:border-l lg:border-plate-hairline lg:pl-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                            {t('BÀI TOÁN', 'PROBLEM')}
                          </div>
                          <p className="mt-2 text-sm text-plate-ink/90 leading-relaxed">
                            {lang === 'vi'
                              ? project.problemVi
                              : project.problemEn}
                          </p>
                        </div>

                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                            {t('GIẢI PHÁP & VAI TRÒ', 'SOLUTION & ROLE')}
                          </div>
                          <p className="mt-2 text-sm text-plate-ink/90 leading-relaxed">
                            {lang === 'vi'
                              ? project.solutionVi
                              : project.solutionEn}
                          </p>
                        </div>

                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                            {t('KẾT QUẢ & MINH CHỨNG', 'OUTCOME & PROOF')}
                          </div>
                          <p className="mt-2 text-sm text-plate-ink/90 leading-relaxed">
                            {lang === 'vi'
                              ? project.impactVi
                              : project.impactEn}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Inline expandable BA & Architecture disclosure */}
                    {isExpanded && (
                      <div className="mt-6 border-t border-dashed border-plate-hairline pt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                            {t(
                              'PHÂN TÍCH KIẾN TRÚC & VẬN HÀNH',
                              'ARCHITECTURE & OPS NOTES',
                            )}
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-plate-ink/90">
                            {lang === 'vi'
                              ? project.architectureNotesVi
                              : project.architectureNotesEn}
                          </p>
                        </div>
                        {project.architectureMermaid && (
                          <div className="lg:col-span-5">
                            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                              MERMAID TOPOLOGY SPEC
                            </div>
                            <pre className="mt-2 overflow-x-auto border border-plate-hairline p-3 font-mono text-xs text-plate-ink">
                              {project.architectureMermaid}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* M5 — CRYPTOGRAPHICALLY VERIFIABLE ACHIEVEMENTS (Open hairline plates + PlateFrame VNPT red-stamp proof) */}
          <section
            id="m5-achievements"
            aria-label="M5 Thành tích và Chứng chỉ"
            className="pt-16 pb-14 border-b border-plate-hairline"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-plate-hairline pb-4">
              <h2 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-plate-ink">
                {t(
                  'M5 — Thành tích & Minh chứng Xác thực',
                  'M5 — Verified Achievements & Proofs',
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                {data.meta.signingAlgorithm} · KEY{' '}
                {data.meta.publicKeyFingerprint.slice(0, 8)}
              </span>
            </div>

            <div className="mt-8 divide-y divide-plate-hairline border-b border-plate-hairline">
              {data.achievements.map((ach) => {
                const isVerified =
                  ach.verificationStatus === 'VERIFIED' && ach.signatureValid;
                const isPending = ach.verificationStatus === 'PENDING';
                const hasRedStampSpread = ach.evidenceGallery.length >= 2;
                return (
                  <article
                    key={ach.id}
                    className="py-8 first:pt-2 grid grid-cols-1 gap-8 lg:grid-cols-12"
                  >
                    <div className="lg:col-span-7">
                      <h3 className="text-xl font-medium text-plate-ink leading-snug">
                        {lang === 'vi' ? ach.titleVi : ach.titleEn}
                      </h3>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 ${
                            isVerified
                              ? 'border-plate-verified text-plate-verified'
                              : isPending
                                ? 'border-plate-amber text-plate-amber'
                                : 'border-plate-vermilion text-plate-vermilion'
                          }`}
                        >
                          {isVerified ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : isPending ? (
                            <Clock className="h-3.5 w-3.5" />
                          ) : (
                            <ShieldAlert className="h-3.5 w-3.5" />
                          )}
                          {isVerified
                            ? t('ĐÃ KÝ XÁC THỰC ED25519', 'VERIFIED (ED25519)')
                            : isPending
                              ? t('CHỜ NGƯỜI XÁC THỰC DUYỆT', 'PENDING VERIFIER')
                              : t('ĐÃ THU HỒI', 'REVOKED')}
                        </span>
                        <span className="text-plate-muted tabular-nums-strict">
                          {ach.verificationCode} · {ach.issueDate}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-medium text-plate-muted">
                        {lang === 'vi' ? ach.issuerVi : ach.issuerEn}
                      </p>

                      <p className="mt-3 text-[15px] text-plate-ink/90 leading-relaxed max-w-[68ch]">
                        {lang === 'vi' ? ach.descriptionVi : ach.descriptionEn}
                      </p>

                      <div className="mt-4 font-mono text-[11px] text-plate-muted break-all tabular-nums-strict">
                        SHA-256: {ach.evidenceSha256}
                      </div>
                    </div>

                    <div className="lg:col-span-5 lg:border-l lg:border-plate-hairline lg:pl-7 flex flex-col justify-between gap-4">
                      {ach.evidenceGallery.length > 0 ? (
                        <PlateFrame>
                          <button
                            type="button"
                            onClick={() => setActiveEvidence(ach)}
                            className="group block w-full border border-plate-hairline p-2 text-left transition-colors hover:border-plate-ink"
                          >
                            {hasRedStampSpread ? (
                              <div className="grid grid-cols-2 gap-2">
                                <img
                                  src={ach.evidenceGallery[0]}
                                  alt={
                                    lang === 'vi'
                                      ? `${ach.titleVi} — Trang 1`
                                      : `${ach.titleEn} — Page 1`
                                  }
                                  className="h-44 w-full object-cover object-top border border-plate-hairline/60"
                                />
                                <img
                                  src={ach.evidenceGallery[1]}
                                  alt={
                                    lang === 'vi'
                                      ? `${ach.titleVi} — Trang 2 (Điểm 9.5/10 & Dấu đỏ VNPT)`
                                      : `${ach.titleEn} — Page 2 (9.5/10 Score & Official VNPT Seal)`
                                  }
                                  className="h-44 w-full object-cover object-[55%_28%] border border-plate-hairline/60"
                                />
                              </div>
                            ) : (
                              <img
                                src={ach.evidenceGallery[0]}
                                alt={lang === 'vi' ? ach.titleVi : ach.titleEn}
                                className="h-44 w-full object-cover object-center"
                              />
                            )}
                            <span className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-plate-ink px-0.5">
                              <span>
                                {t(
                                  `PLATE MINH CHỨNG · PHÓNG TO (${ach.evidenceGallery.length} TRANG · DẤU ĐỎ 9.5/10)`,
                                  `PROOF PLATE · INSPECT FULL (${ach.evidenceGallery.length} PAGES · 9.5/10 SEAL)`,
                                )}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                            </span>
                          </button>
                        </PlateFrame>
                      ) : (
                        <div className="border-t border-b border-dashed border-plate-hairline py-4 font-mono text-[11px] text-plate-muted leading-relaxed">
                          {ach.verifierNote || (staticDemo && t('Dữ liệu mẫu chỉ đọc', 'Read-only demo')) ||
                            t(
                              'Sẵn sàng kiểm tra mã băm SHA-256 công khai và ký duyệt Ed25519 qua Cổng Người xác thực (/admin).',
                              'Publicly hash-verifiable; ready for live Verifier Ed25519 signing in /admin.',
                            )}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/verify/${ach.verificationCode}`}
                          className="plate-btn-primary flex-1 py-2.5"
                        >
                          <FileCheck2 className="h-3.5 w-3.5" />
                          {t('QR & KIỂM TRA TỆP', 'QR & TAMPER CHECK')}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* M6 — ACTIVITIES & EXPERIENCE BY YEAR */}
          <section
            id="m6-experience"
            aria-label="M6 Hoạt động và Kinh nghiệm"
            className="pt-16 pb-14 border-b border-plate-hairline"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-plate-hairline pb-4">
              <h2 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-plate-ink">
                {t(
                  'M6 — Hoạt động & Kinh nghiệm theo Năm',
                  'M6 — Experience & Activities by Year',
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                {t(
                  'THỰC TẬP · ĐOÀN HỘI · CỘNG ĐỒNG',
                  'INTERNSHIP · LEADERSHIP · COMMUNITY',
                )}
              </span>
            </div>

            <div className="mt-8 space-y-10">
              {experiencesByYear.map(([year, items]) => (
                <div
                  key={year}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="lg:col-span-2">
                    <span className="font-mono text-3xl font-normal tracking-[-0.02em] text-plate-ink tabular-nums-strict">
                      {year}
                    </span>
                  </div>
                  <div className="lg:col-span-10 divide-y divide-plate-hairline border-t border-plate-hairline">
                    {items.map((exp) => (
                      <div key={exp.id} className="py-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-lg font-medium text-plate-ink">
                            {lang === 'vi' ? exp.titleVi : exp.titleEn}
                          </h3>
                          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted tabular-nums-strict">
                            {exp.period}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-plate-muted">
                          {lang === 'vi'
                            ? exp.organizationVi
                            : exp.organizationEn}
                        </p>
                        <p className="mt-2.5 text-[15px] text-plate-ink/90 leading-relaxed max-w-[70ch]">
                          {lang === 'vi' ? exp.summaryVi : exp.summaryEn}
                        </p>
                        <ul className="mt-3 space-y-1.5 text-sm text-plate-muted">
                          {(lang === 'vi'
                            ? exp.highlightsVi
                            : exp.highlightsEn
                          ).map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1 w-1 shrink-0 bg-plate-ink"
                              />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* M7 — DEVELOPMENT JOURNAL / BLOG (Heading leads; metadata below; inline expandable reader) */}
          <section
            id="m7-journal"
            aria-label="M7 Nhật ký phát triển"
            className="pt-16 pb-10"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-plate-hairline pb-4">
              <h2 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-plate-ink">
                {t(
                  'M7 — Nhật ký Phát triển Kỹ thuật',
                  'M7 — Engineering Journal',
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted">
                {t('BÀI VIẾT MỚI NHẤT', 'LATEST NOTES')}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {data.blogPosts.map((post) => {
                const isOpen = expandedPostId === post.id;
                return (
                  <article
                    key={post.id}
                    className="border-t border-plate-ink pt-5 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="text-xl font-medium text-plate-ink leading-snug">
                        {lang === 'vi' ? post.titleVi : post.titleEn}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted tabular-nums-strict">
                        <span>
                          {new Date(post.publishedAt).toLocaleDateString(
                            lang === 'vi' ? 'vi-VN' : 'en-US',
                          )}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span>{post.tags.join(' · ')}</span>
                      </div>
                      <p className="mt-3 text-sm text-plate-muted leading-relaxed">
                        {lang === 'vi' ? post.excerptVi : post.excerptEn}
                      </p>
                      {isOpen && (
                        <div className="mt-4 border-t border-dashed border-plate-hairline pt-4 text-[15px] leading-relaxed text-plate-ink/90 whitespace-pre-line">
                          {lang === 'vi' ? post.contentVi : post.contentEn}
                        </div>
                      )}
                    </div>
                    <div className="mt-5">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedPostId(isOpen ? null : post.id)
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-plate-ink underline hover:text-plate-sealInk"
                      >
                        {isOpen
                          ? t('THU GỌN BÀI VIẾT', 'COLLAPSE ARTICLE')
                          : t('ĐỌC TOÀN BÀI', 'READ ARTICLE')}
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* COLOPHON REGISTRATION RULE & FOOTER */}
          <RegistrationRule className="mt-12" />
          <footer className="mt-2 border-t border-plate-hairline pt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted">
            <div>
              © 2026 {data.profile.fullName} · {data.profile.domain} · UTE –
              VNNIC e-Portfolio
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {!staticDemo && (<a
                href="/api/docs"
                target="_blank"
                rel="noreferrer"
                className="hover:text-plate-ink"
              >
                OpenAPI Docs
              </a>)}
              <Link
                to="/verify/UTE-VNPT-2026-01"
                className="hover:text-plate-ink"
              >
                {t('Cổng Xác thực', 'Verify Portal')}
              </Link>
              {!staticDemo && (<Link to="/admin" className="hover:text-plate-ink">
                {t('Quản trị & Duyệt', 'Admin & Verifier')}
              </Link>)}
            </div>
          </footer>
        </main>
      )}

      {/* Full-resolution VNPT Scan Lightbox Modal (protected inspection task) */}
      {activeEvidence && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'vi' ? activeEvidence.titleVi : activeEvidence.titleEn
          }
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveEvidence(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-plate-ink/65 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-plate-ink bg-plate-ground p-6">
            <div className="flex items-start justify-between gap-4 border-b border-plate-hairline pb-4">
              <div>
                <h3 className="text-lg font-medium text-plate-ink">
                  {lang === 'vi'
                    ? activeEvidence.titleVi
                    : activeEvidence.titleEn}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-plate-muted break-all">
                  {activeEvidence.verificationCode} · SHA-256:{' '}
                  {activeEvidence.evidenceSha256}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEvidence(null)}
                className="border border-plate-ink p-2 hover:bg-plate-ink hover:text-plate-ground"
                aria-label={t('Đóng', 'Close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeEvidence.evidenceGallery.map((imgUrl, idx) => (
                <figure
                  key={imgUrl}
                  className="border border-plate-hairline bg-white p-2"
                >
                  <img
                    src={imgUrl}
                    alt={
                      lang === 'vi'
                        ? `${activeEvidence.titleVi} — Trang ${idx + 1}`
                        : `${activeEvidence.titleEn} — Page ${idx + 1}`
                    }
                    className="w-full h-auto"
                  />
                  <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-plate-muted">
                    {t(
                      `TRANG ${idx + 1} · MINH CHỨNG GỐC`,
                      `PAGE ${idx + 1} · ORIGINAL SCAN`,
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
