import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { TopTokenBar } from '../components/PlateFurniture';
import type {
  Achievement,
  AuditLogItem,
  AuthUser,
  DigitalDomain,
  HealthPayload,
  PortfolioPayload,
} from '../types/portfolio';

type AdminTab =
  | 'profile'
  | 'education'
  | 'skills'
  | 'projects'
  | 'achievements'
  | 'experiences'
  | 'posts'
  | 'verifier'
  | 'audit';

export function AdminPage() {
  const { t } = useI18n();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioPayload | null>(null);
  const [queue, setQueue] = useState<Achievement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [tab, setTab] = useState<AdminTab>('profile');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Profile form state
  const [profileForm, setProfileForm] = useState<Record<string, string>>({});
  // Quick-add forms for CRUD verification across M2–M7
  const [newEduInst, setNewEduInst] = useState('');
  const [newEduProg, setNewEduProg] = useState('');
  const [newEduPeriod, setNewEduPeriod] = useState('2023 – 2027');

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillScore, setNewSkillScore] = useState(80);
  const [newSkillDomain, setNewSkillDomain] =
    useState<DigitalDomain>('PROBLEM_SOLVING');

  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectSlug, setNewProjectSlug] = useState('');
  const [newProjectPeriod, setNewProjectPeriod] = useState('2026');

  const [newAchCode, setNewAchCode] = useState('');
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchIssuer, setNewAchIssuer] = useState('');

  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpOrg, setNewExpOrg] = useState('');
  const [newExpYear, setNewExpYear] = useState(2026);

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostSlug, setNewPostSlug] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const [verifyNotes, setVerifyNotes] = useState<Record<string, string>>({});

  const loadWorkspaceData = useCallback(async (currentUser: AuthUser) => {
    const [p, h, q] = await Promise.all([
      api.getPortfolio(),
      api.getHealth().catch(() => null),
      api.getVerifierQueue().catch(() => []),
    ]);
    setPortfolio(p);
    setHealth(h);
    setQueue(q);
    if (p.profile) {
      setProfileForm({
        fullName: p.profile.fullName,
        roleTitleVi: p.profile.roleTitleVi,
        roleTitleEn: p.profile.roleTitleEn,
        domain: p.profile.domain,
        gpa: p.profile.gpa,
        bioVi: p.profile.bioVi,
        bioEn: p.profile.bioEn,
        careerGoalVi: p.profile.careerGoalVi,
        careerGoalEn: p.profile.careerGoalEn,
      });
    }
    if (currentUser.role === 'ADMIN') {
      const logs = await api.getAuditLogs().catch(() => []);
      setAuditLogs(logs);
    } else {
      setTab('verifier');
    }
  }, []);

  useEffect(() => {
    api.getHealth().then(setHealth).catch(() => null);
    if (!getStoredToken()) return;
    api
      .me()
      .then(async (u) => {
        setUser(u);
        await loadWorkspaceData(u);
      })
      .catch(() => setStoredToken(null));
  }, [loadWorkspaceData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await api.login(email, password);
      setStoredToken(res.accessToken);
      setUser(res.user);
      setPassword('');
      await loadWorkspaceData(res.user);
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setStatusMsg(null);
  };

  const runAction = async (fn: () => Promise<unknown>, successText: string) => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      if (user) await loadWorkspaceData(user);
      setStatusMsg(successText);
    } catch (err) {
      setStatusMsg(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const domainStr =
    portfolio?.profile?.domain || health?.domain || 'phanvankhanh.id.vn';

  return (
    <div className="min-h-screen bg-transparent text-plate-ink">
      <TopTokenBar health={health} domain={domainStr} />

      <main className="mx-auto max-w-[1260px] px-4 py-10 sm:px-8">
        {!user ? (
          <div className="mx-auto max-w-md border border-plate-ink bg-white/70 p-8">
            <h1 className="text-2xl font-medium text-plate-ink">
              {t('Đăng nhập Quản trị & Xác thực', 'Admin & Verifier Sign In')}
            </h1>
            <p className="mt-2 text-sm text-plate-muted leading-relaxed">
              {t(
                'Sử dụng tài khoản Quản trị (ADMIN) để chỉnh sửa M1–M7, hoặc tài khoản Người xác thực (VERIFIER) để ký duyệt chứng chỉ Ed25519. Tài khoản thử nghiệm được cung cấp riêng trong form nộp bài.',
                'Sign in as ADMIN to manage M1–M7 records, or VERIFIER to approve and Ed25519-sign credentials. Judge test credentials are supplied securely via the submission form.',
              )}
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="plate-input"
                  placeholder="admin@phanvankhanh.id.vn"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-plate-muted mb-1.5">
                  {t('Mật khẩu', 'Password')}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="plate-input"
                  placeholder="••••••••••••"
                />
              </div>

              {authError && (
                <div className="border border-plate-vermilion bg-plate-warm px-3 py-2 text-xs text-plate-vermilion">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="plate-btn-primary w-full"
              >
                {busy
                  ? t('ĐANG XÁC THỰC...', 'SIGNING IN...')
                  : t('ĐĂNG NHẬP', 'SIGN IN')}
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Workspace Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-plate-hairline pb-5">
              <div>
                <h1 className="text-2xl sm:text-3xl font-normal tracking-[-0.02em]">
                  {user.role === 'ADMIN'
                    ? t('Bảng Quản trị Hồ sơ (ADMIN)', 'Portfolio Admin Console')
                    : t('Cổng Người Xác thực Minh chứng (VERIFIER)', 'Credential Verifier Console')}
                </h1>
                <p className="mt-1 font-mono text-xs text-plate-muted">
                  {user.name} ({user.email}) · ROLE: {user.role}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user.role === 'ADMIN' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => api.resetDemo(),
                        t(
                          'Đã khôi phục dữ liệu demo chuẩn cuộc thi thành công.',
                          'Demo data reset completed cleanly.',
                        ),
                      )
                    }
                    className="plate-btn-secondary py-2"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t('KHÔI PHỤC DEMO', 'RESET DEMO')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="plate-btn-primary py-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t('ĐĂNG XUẤT', 'SIGN OUT')}
                </button>
              </div>
            </div>

            {statusMsg && (
              <div className="mt-4 border border-plate-ink bg-plate-seal/55 px-4 py-2.5 font-mono text-xs text-plate-ink">
                {statusMsg}
              </div>
            )}

            {/* Tabs */}
            <div className="mt-6 flex flex-wrap gap-2 border-b border-plate-hairline pb-4 font-mono text-[11px] uppercase tracking-[0.12em]">
              {user.role === 'ADMIN' && (
                <>
                  {(
                    [
                      ['profile', 'M1 Profile'],
                      ['education', 'M2 Education'],
                      ['skills', 'M3 Skills'],
                      ['projects', 'M4 Projects'],
                      ['achievements', 'M5 Achievements'],
                      ['experiences', 'M6 Experience'],
                      ['posts', 'M7 Journal'],
                      ['verifier', 'Verify Queue (View)'],
                      ['audit', 'Audit Log'],
                    ] as [AdminTab, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTab(id)}
                      className={`border px-3 py-1.5 transition-colors ${
                        tab === id
                          ? 'border-plate-ink bg-plate-ink text-plate-ground'
                          : 'border-plate-hairline text-plate-ink hover:border-plate-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </>
              )}
              {user.role === 'VERIFIER' && (
                <button
                  type="button"
                  onClick={() => setTab('verifier')}
                  className="border border-plate-ink bg-plate-ink px-3 py-1.5 text-plate-ground"
                >
                  {t('HÀNG ĐỢI KÝ CHỨNG THỰC ED25519', 'ED25519 VERIFICATION QUEUE')}
                </button>
              )}
            </div>

            {/* TAB CONTENT: M1 PROFILE */}
            {tab === 'profile' && user.role === 'ADMIN' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    () => api.updateProfile(profileForm),
                    t('Đã cập nhật hồ sơ M1 lên trang công khai.', 'Updated M1 Profile.'),
                  );
                }}
                className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 border border-plate-hairline bg-white/55 p-6"
              >
                {[
                  ['fullName', 'Họ và tên'],
                  ['domain', 'Tên miền .id.vn'],
                  ['roleTitleVi', 'Chức danh (VI)'],
                  ['roleTitleEn', 'Role Title (EN)'],
                  ['gpa', 'GPA'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                      {label}
                    </label>
                    <input
                      type="text"
                      value={profileForm[key] || ''}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                      className="plate-input"
                    />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                    Tóm tắt bản thân (VI)
                  </label>
                  <textarea
                    rows={3}
                    value={profileForm.bioVi || ''}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, bioVi: e.target.value }))
                    }
                    className="plate-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                    Mục tiêu nghề nghiệp (VI)
                  </label>
                  <textarea
                    rows={2}
                    value={profileForm.careerGoalVi || ''}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        careerGoalVi: e.target.value,
                      }))
                    }
                    className="plate-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <button type="submit" disabled={busy} className="plate-btn-primary">
                    {t('LƯU THAY ĐỔI M1', 'SAVE M1 PROFILE')}
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: M2 EDUCATION */}
            {tab === 'education' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newEduInst.trim() || !newEduProg.trim()) return;
                    runAction(
                      () =>
                        api.createEntity('education', {
                          institutionVi: newEduInst.trim(),
                          institutionEn: newEduInst.trim(),
                          programVi: newEduProg.trim(),
                          programEn: newEduProg.trim(),
                          period: newEduPeriod.trim(),
                          gpa: '3.57 / 4.0',
                          highlightsVi: ['Cập nhật từ trang Quản trị M2.'],
                          highlightsEn: ['Managed via M2 Admin console.'],
                          courses: ['Công nghệ thông tin'],
                        }),
                      'Đã thêm mục Học vấn M2 mới.',
                    ).then(() => {
                      setNewEduInst('');
                      setNewEduProg('');
                    });
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-4">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Trường / Đơn vị đào tạo
                    </label>
                    <input
                      type="text"
                      required
                      value={newEduInst}
                      onChange={(e) => setNewEduInst(e.target.value)}
                      className="plate-input"
                      placeholder="Trường ĐH Sư phạm Kỹ thuật"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Ngành / Chương trình
                    </label>
                    <input
                      type="text"
                      required
                      value={newEduProg}
                      onChange={(e) => setNewEduProg(e.target.value)}
                      className="plate-input"
                      placeholder="Công nghệ thông tin"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Thời gian
                    </label>
                    <input
                      type="text"
                      value={newEduPeriod}
                      onChange={(e) => setNewEduPeriod(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" disabled={busy} className="plate-btn-primary w-full py-2.5">
                      <Plus className="h-3.5 w-3.5" />
                      THÊM
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-medium">{edu.institutionVi}</span>
                        <span className="ml-2 font-mono text-xs text-plate-muted">
                          {edu.programVi} · {edu.period}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => api.deleteEntity('education', edu.id),
                            'Đã xóa mục Học vấn M2.',
                          )
                        }
                        className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        XÓA
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M3 SKILLS */}
            {tab === 'skills' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newSkillName.trim()) return;
                    runAction(
                      () =>
                        api.createEntity('skills', {
                          name: newSkillName.trim(),
                          category: 'TECHNICAL',
                          digitalDomain: newSkillDomain,
                          proficiency: Number(newSkillScore),
                          levelLabelVi: 'Thực hành tốt',
                          levelLabelEn: 'Proficient',
                          evidenceNoteVi: 'Cập nhật động từ trang Quản trị.',
                          evidenceNoteEn: 'Dynamically managed from Admin console.',
                        }),
                      'Đã thêm kỹ năng M3 mới.',
                    ).then(() => setNewSkillName(''));
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Tên kỹ năng mới
                    </label>
                    <input
                      type="text"
                      required
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      className="plate-input"
                      placeholder="VD: Kubernetes / Terraform"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Miền TT 02/2025
                    </label>
                    <select
                      value={newSkillDomain}
                      onChange={(e) =>
                        setNewSkillDomain(e.target.value as DigitalDomain)
                      }
                      className="plate-input"
                    >
                      <option value="DATA_INFO">D1: Dữ liệu & Thông tin</option>
                      <option value="COMM_COLLAB">D2: Giao tiếp & Hợp tác</option>
                      <option value="DIGITAL_CONTENT">D3: Sáng tạo nội dung</option>
                      <option value="SAFETY">D4: An toàn số</option>
                      <option value="PROBLEM_SOLVING">D5: Giải quyết vấn đề</option>
                      <option value="AI_APPLICATION">D6: Ứng dụng AI</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Mức độ (%)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={newSkillScore}
                      onChange={(e) => setNewSkillScore(Number(e.target.value))}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" disabled={busy} className="plate-btn-primary w-full py-2.5">
                      <Plus className="h-3.5 w-3.5" />
                      THÊM
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.skills.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-medium">{s.name}</span>
                        <span className="ml-2 font-mono text-xs text-plate-muted">
                          {s.digitalDomain} · {s.proficiency}%
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => api.deleteEntity('skills', s.id),
                            `Đã xóa kỹ năng "${s.name}".`,
                          )
                        }
                        className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        XÓA
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M4 PROJECTS */}
            {tab === 'projects' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newProjectTitle.trim() || !newProjectSlug.trim()) return;
                    runAction(
                      () =>
                        api.createEntity('projects', {
                          slug: newProjectSlug.trim().toLowerCase(),
                          titleVi: newProjectTitle.trim(),
                          titleEn: newProjectTitle.trim(),
                          period: newProjectPeriod,
                          roleVi: 'Fullstack & DevOps Developer',
                          roleEn: 'Fullstack & DevOps Developer',
                          status: 'IN_PROGRESS',
                          problemVi: 'Mô tả bài toán dự án (cập nhật qua Admin).',
                          problemEn: 'Project problem statement.',
                          solutionVi: 'Triển khai giải pháp Fullstack/DevOps.',
                          solutionEn: 'Fullstack/DevOps implementation.',
                          architectureNotesVi: 'Đóng gói Docker + REST API.',
                          architectureNotesEn: 'Dockerized REST API architecture.',
                          impactVi: 'Đang theo dõi kết quả triển khai.',
                          impactEn: 'Tracking deployment outcomes.',
                          techStack: ['NestJS', 'ReactJS', 'PostgreSQL', 'Docker'],
                          digitalDomains: ['PROBLEM_SOLVING', 'SAFETY'],
                        }),
                      'Đã thêm dự án M4 mới.',
                    ).then(() => {
                      setNewProjectTitle('');
                      setNewProjectSlug('');
                    });
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Tên dự án mới
                    </label>
                    <input
                      type="text"
                      required
                      value={newProjectTitle}
                      onChange={(e) => setNewProjectTitle(e.target.value)}
                      className="plate-input"
                      placeholder="Tên dự án"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Slug
                    </label>
                    <input
                      type="text"
                      required
                      value={newProjectSlug}
                      onChange={(e) => setNewProjectSlug(e.target.value)}
                      className="plate-input font-mono text-xs"
                      placeholder="my-new-project"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Thời gian
                    </label>
                    <input
                      type="text"
                      value={newProjectPeriod}
                      onChange={(e) => setNewProjectPeriod(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" disabled={busy} className="plate-btn-primary w-full py-2.5">
                      <Plus className="h-3.5 w-3.5" />
                      THÊM
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-medium">{p.titleVi}</span>
                        <span className="ml-2 font-mono text-xs text-plate-muted">
                          [{p.status}] · {p.period}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => api.deleteEntity('projects', p.id),
                            `Đã xóa dự án "${p.titleVi}".`,
                          )
                        }
                        className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        XÓA
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M5 ACHIEVEMENTS */}
            {tab === 'achievements' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newAchCode.trim() || !newAchTitle.trim()) return;
                    runAction(
                      () =>
                        api.createEntity('achievements', {
                          verificationCode: newAchCode.trim().toUpperCase(),
                          titleVi: newAchTitle.trim(),
                          titleEn: newAchTitle.trim(),
                          issuerVi: newAchIssuer.trim() || 'UTE – ĐH Đà Nẵng',
                          issuerEn: newAchIssuer.trim() || 'UTE – University of Danang',
                          issueDate: '2026',
                          category: 'CERTIFICATE',
                          digitalDomain: 'SAFETY',
                          descriptionVi:
                            'Minh chứng mới tạo ở trạng thái PENDING chờ Verifier ký Ed25519.',
                          descriptionEn:
                            'Newly submitted credential awaiting Verifier Ed25519 signature.',
                        }),
                      'Đã tạo minh chứng mới ở trạng thái PENDING.',
                    ).then(() => {
                      setNewAchCode('');
                      setNewAchTitle('');
                      setNewAchIssuer('');
                    });
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Mã xác thực
                    </label>
                    <input
                      type="text"
                      required
                      value={newAchCode}
                      onChange={(e) => setNewAchCode(e.target.value)}
                      className="plate-input font-mono text-xs uppercase"
                      placeholder="UTE-CERT-2026-02"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Tên thành tích / chứng chỉ
                    </label>
                    <input
                      type="text"
                      required
                      value={newAchTitle}
                      onChange={(e) => setNewAchTitle(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Đơn vị cấp
                    </label>
                    <input
                      type="text"
                      value={newAchIssuer}
                      onChange={(e) => setNewAchIssuer(e.target.value)}
                      className="plate-input"
                      placeholder="UTE / VNNIC"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" disabled={busy} className="plate-btn-primary w-full py-2.5">
                      <Plus className="h-3.5 w-3.5" />
                      THÊM
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.achievements.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-mono text-xs mr-2">
                          {a.verificationCode}
                        </span>
                        <span className="font-medium">{a.titleVi}</span>
                        <span className="ml-2 font-mono text-[11px] uppercase text-plate-muted">
                          [{a.verificationStatus}]
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => api.deleteEntity('achievements', a.id),
                            `Đã xóa minh chứng ${a.verificationCode}.`,
                          )
                        }
                        className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        XÓA
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M6 EXPERIENCES */}
            {tab === 'experiences' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newExpTitle.trim()) return;
                    runAction(
                      () =>
                        api.createEntity('experiences', {
                          titleVi: newExpTitle.trim(),
                          titleEn: newExpTitle.trim(),
                          organizationVi: newExpOrg.trim() || 'UTE – ĐH Đà Nẵng',
                          organizationEn: newExpOrg.trim() || 'UTE – University of Danang',
                          type: 'WORK',
                          period: String(newExpYear),
                          year: Number(newExpYear),
                          summaryVi: 'Hoạt động / kinh nghiệm được thêm từ trang Quản trị.',
                          summaryEn: 'Experience added via Admin console.',
                          highlightsVi: ['Đóng góp thực tế và minh chứng cụ thể.'],
                          highlightsEn: ['Verified practical contribution.'],
                        }),
                      'Đã thêm kinh nghiệm M6.',
                    ).then(() => {
                      setNewExpTitle('');
                      setNewExpOrg('');
                    });
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Tiêu đề hoạt động / kinh nghiệm
                    </label>
                    <input
                      type="text"
                      required
                      value={newExpTitle}
                      onChange={(e) => setNewExpTitle(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Tổ chức
                    </label>
                    <input
                      type="text"
                      value={newExpOrg}
                      onChange={(e) => setNewExpOrg(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      Năm
                    </label>
                    <input
                      type="number"
                      value={newExpYear}
                      onChange={(e) => setNewExpYear(Number(e.target.value))}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" disabled={busy} className="plate-btn-primary w-full py-2.5">
                      <Plus className="h-3.5 w-3.5" />
                      THÊM
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-mono text-xs mr-2">{exp.year}</span>
                        <span className="font-medium">{exp.titleVi}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => api.deleteEntity('experiences', exp.id),
                            'Đã xóa mục M6.',
                          )
                        }
                        className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        XÓA
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M7 JOURNAL */}
            {tab === 'posts' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPostTitle.trim() || !newPostSlug.trim()) return;
                    runAction(
                      () =>
                        api.createEntity('posts', {
                          slug: newPostSlug.trim().toLowerCase(),
                          titleVi: newPostTitle.trim(),
                          titleEn: newPostTitle.trim(),
                          excerptVi: newPostContent.slice(0, 140),
                          excerptEn: newPostContent.slice(0, 140),
                          contentVi: newPostContent.trim(),
                          contentEn: newPostContent.trim(),
                          tags: ['Engineering', 'DevOps'],
                          published: true,
                        }),
                      'Đã đăng bài viết M7 mới.',
                    ).then(() => {
                      setNewPostTitle('');
                      setNewPostSlug('');
                      setNewPostContent('');
                    });
                  }}
                  className="space-y-3 border border-plate-hairline bg-white/55 p-4"
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      className="plate-input"
                      placeholder="Tiêu đề bài viết M7"
                    />
                    <input
                      type="text"
                      required
                      value={newPostSlug}
                      onChange={(e) => setNewPostSlug(e.target.value)}
                      className="plate-input font-mono text-xs"
                      placeholder="slug-bai-viet"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    className="plate-input"
                    placeholder="Nội dung chia sẻ kiến thức..."
                  />
                  <button type="submit" disabled={busy} className="plate-btn-primary py-2">
                    <Plus className="h-3.5 w-3.5" />
                    ĐĂNG BÀI M7
                  </button>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.blogPosts.map((post) => (
                    <div
                      key={post.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <span className="font-medium">{post.titleVi}</span>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => api.deleteEntity('posts', post.id),
                            'Đã xóa bài viết M7.',
                          )
                        }
                        className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        XÓA
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: VERIFIER QUEUE */}
            {tab === 'verifier' && (
              <div className="mt-6 space-y-4">
                {user.role === 'ADMIN' && (
                  <div className="border border-plate-amber bg-plate-warm px-4 py-3 text-xs font-mono text-plate-amber">
                    {t(
                      'Tách biệt phân quyền (RBAC): Tài khoản ADMIN chỉ xem hàng đợi. Để bấm ký Ed25519 hoặc Thu hồi, vui lòng đăng nhập bằng tài khoản VERIFIER.',
                      'Strict RBAC separation: ADMIN is read-only here. Sign in as VERIFIER to cryptographically sign or revoke achievements.',
                    )}
                  </div>
                )}

                {queue.map((ach) => (
                  <div
                    key={ach.id}
                    className="border border-plate-hairline bg-white/60 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono text-xs">
                        <span className="font-medium text-plate-ink mr-2">
                          {ach.verificationCode}
                        </span>
                        <span
                          className={`border px-2 py-0.5 text-[10px] uppercase ${
                            ach.verificationStatus === 'VERIFIED'
                              ? 'border-plate-verified text-plate-verified'
                              : ach.verificationStatus === 'PENDING'
                                ? 'border-plate-amber text-plate-amber'
                                : 'border-plate-vermilion text-plate-vermilion'
                          }`}
                        >
                          {ach.verificationStatus}
                        </span>
                      </div>
                      <Link
                        to={`/verify/${ach.verificationCode}`}
                        className="font-mono text-[11px] uppercase underline text-plate-ink"
                      >
                        /verify/{ach.verificationCode}
                      </Link>
                    </div>

                    <div className="text-base font-medium text-plate-ink">
                      {ach.titleVi}
                    </div>
                    <div className="font-mono text-[11px] text-plate-muted break-all">
                      SHA-256: {ach.evidenceSha256}
                    </div>

                    {user.role === 'VERIFIER' && (
                      <div className="pt-2 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={verifyNotes[ach.id] || ''}
                          onChange={(e) =>
                            setVerifyNotes((prev) => ({
                              ...prev,
                              [ach.id]: e.target.value,
                            }))
                          }
                          className="plate-input flex-1 text-xs"
                          placeholder={t(
                            'Ghi chú xác thực (tùy chọn)...',
                            'Verification note (optional)...',
                          )}
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              () =>
                                api.verifyAchievement(
                                  ach.id,
                                  verifyNotes[ach.id] || '',
                                ),
                              `Đã ký số Ed25519 thành công cho ${ach.verificationCode}.`,
                            )
                          }
                          className="plate-btn-primary py-2 shrink-0"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {t('DUYỆT & KÝ ED25519', 'APPROVE & SIGN')}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              () =>
                                api.revokeAchievement(
                                  ach.id,
                                  verifyNotes[ach.id] || '',
                                ),
                              `Đã thu hồi chứng thực ${ach.verificationCode}.`,
                            )
                          }
                          className="plate-btn-secondary py-2 shrink-0 border-plate-vermilion text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                        >
                          <ShieldOff className="h-3.5 w-3.5" />
                          {t('THU HỒI', 'REVOKE')}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: AUDIT LOGS */}
            {tab === 'audit' && user.role === 'ADMIN' && (
              <div className="mt-6 border border-plate-hairline bg-white/50 overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="border-b border-plate-hairline bg-plate-ground uppercase text-[10px] tracking-[0.12em] text-plate-muted">
                    <tr>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-plate-hairline">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-2.5 whitespace-nowrap text-plate-muted tabular-nums-strict">
                          {new Date(log.createdAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {log.actorEmail} ({log.actorRole})
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 border border-plate-hairline px-2 py-0.5">
                            <CheckCircle2 className="h-3 w-3 text-plate-verified" />
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-sans text-sm text-plate-ink">
                          {log.summary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
