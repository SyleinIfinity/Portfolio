import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  Trash2,
  X,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { TopTokenBar } from '../components/PlateFurniture';
import type {
  Achievement,
  AuditLogItem,
  AuthUser,
  BlogPost,
  DigitalDomain,
  Education,
  Experience,
  HealthPayload,
  PortfolioPayload,
  Project,
  ProjectStatus,
  Skill,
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

const DOMAIN_OPTIONS: { value: DigitalDomain; labelVi: string; labelEn: string }[] = [
  { value: 'DATA_INFO', labelVi: 'D1: Dữ liệu & Thông tin', labelEn: 'D1: Data & Info' },
  { value: 'COMM_COLLAB', labelVi: 'D2: Giao tiếp & Hợp tác', labelEn: 'D2: Comm & Collab' },
  { value: 'DIGITAL_CONTENT', labelVi: 'D3: Sáng tạo nội dung', labelEn: 'D3: Digital Content' },
  { value: 'SAFETY', labelVi: 'D4: An toàn số', labelEn: 'D4: Safety' },
  { value: 'PROBLEM_SOLVING', labelVi: 'D5: Giải quyết vấn đề', labelEn: 'D5: Problem Solving' },
  { value: 'AI_APPLICATION', labelVi: 'D6: Ứng dụng AI', labelEn: 'D6: AI Application' },
];

export function AdminPage() {
  const { lang, t } = useI18n();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioPayload | null>(null);
  const [adminPosts, setAdminPosts] = useState<BlogPost[]>([]);
  const [queue, setQueue] = useState<Achievement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [tab, setTab] = useState<AdminTab>('profile');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // M1 Profile form state
  const [profileForm, setProfileForm] = useState<Record<string, string>>({});

  // Create forms (M2–M7)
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
  const [newPostPublished, setNewPostPublished] = useState(true);

  // Inline edit states (M2–M7)
  const [editingEdu, setEditingEdu] = useState<Education | null>(null);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingAch, setEditingAch] = useState<Achievement | null>(null);
  const [editingExp, setEditingExp] = useState<Experience | null>(null);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);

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
      const [logs, posts] = await Promise.all([
        api.getAuditLogs().catch(() => []),
        api.listAdminPosts().catch(() => p.blogPosts),
      ]);
      setAuditLogs(logs);
      setAdminPosts(posts);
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

  const runAction = async (
    fn: () => Promise<unknown>,
    successText: string,
  ): Promise<boolean> => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      if (user) await loadWorkspaceData(user);
      setStatusMsg(successText);
      return true;
    } catch (err) {
      setStatusMsg(`Error: ${(err as Error).message}`);
      return false;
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
                'Sử dụng tài khoản Quản trị (ADMIN) để thêm/sửa/xóa M1–M7, hoặc tài khoản Người xác thực (VERIFIER) để ký duyệt chứng chỉ Ed25519. Tài khoản thử nghiệm được cung cấp riêng trong form nộp bài.',
                'Sign in as ADMIN to create/edit/delete M1–M7 records, or VERIFIER to approve and Ed25519-sign credentials. Judge test credentials are supplied securely via the submission form.',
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
                    : t(
                        'Cổng Người Xác thực Minh chứng (VERIFIER)',
                        'Credential Verifier Console',
                      )}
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
              <div
                role="status"
                className={`mt-4 border px-4 py-2.5 font-mono text-xs ${
                  statusMsg.startsWith('Error:')
                    ? 'border-plate-vermilion bg-plate-warm text-plate-vermilion'
                    : 'border-plate-ink bg-plate-seal/55 text-plate-ink'
                }`}
              >
                {statusMsg}
              </div>
            )}

            {/* Tabs */}
            <div className="mt-6 flex flex-wrap gap-2 border-b border-plate-hairline pb-4 font-mono text-[11px] uppercase tracking-[0.12em]">
              {user.role === 'ADMIN' && (
                <>
                  {(
                    [
                      ['profile', t('M1 Hồ sơ', 'M1 Profile')],
                      ['education', t('M2 Học vấn', 'M2 Education')],
                      ['skills', t('M3 Kỹ năng', 'M3 Skills')],
                      ['projects', t('M4 Dự án', 'M4 Projects')],
                      ['achievements', t('M5 Minh chứng', 'M5 Achievements')],
                      ['experiences', t('M6 Kinh nghiệm', 'M6 Experience')],
                      ['posts', t('M7 Nhật ký', 'M7 Journal')],
                      ['verifier', t('Hàng đợi duyệt', 'Verify Queue')],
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
                  {t(
                    'HÀNG ĐỢI KÝ CHỨNG THỰC ED25519',
                    'ED25519 VERIFICATION QUEUE',
                  )}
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
                    t(
                      'Đã cập nhật hồ sơ M1 lên trang công khai.',
                      'Updated M1 Profile.',
                    ),
                  );
                }}
                className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 border border-plate-hairline bg-white/55 p-6"
              >
                {[
                  ['fullName', t('Họ và tên', 'Full Name')],
                  ['domain', t('Tên miền .id.vn', '.id.vn Domain')],
                  ['roleTitleVi', t('Chức danh (VI)', 'Role Title (VI)')],
                  ['roleTitleEn', t('Chức danh (EN)', 'Role Title (EN)')],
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
                <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                      {t('Tóm tắt bản thân (VI)', 'Bio (VI)')}
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.bioVi || ''}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          bioVi: e.target.value,
                        }))
                      }
                      className="plate-input"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                      {t('Tóm tắt bản thân (EN)', 'Bio (EN)')}
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.bioEn || ''}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          bioEn: e.target.value,
                        }))
                      }
                      className="plate-input"
                    />
                  </div>
                </div>
                <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                      {t('Mục tiêu nghề nghiệp (VI)', 'Career Goal (VI)')}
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
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-plate-muted mb-1">
                      {t('Mục tiêu nghề nghiệp (EN)', 'Career Goal (EN)')}
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.careerGoalEn || ''}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          careerGoalEn: e.target.value,
                        }))
                      }
                      className="plate-input"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="plate-btn-primary"
                  >
                    {t('LƯU THAY ĐỔI M1', 'SAVE M1 PROFILE')}
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: M2 EDUCATION */}
            {tab === 'education' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newEduInst.trim() || !newEduProg.trim()) return;
                    const ok = await runAction(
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
                      t('Đã thêm mục Học vấn M2 mới.', 'Added M2 Education item.'),
                    );
                    if (ok) {
                      setNewEduInst('');
                      setNewEduProg('');
                    }
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-4">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      {t('Trường / Đơn vị đào tạo', 'Institution')}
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
                      {t('Ngành / Chương trình', 'Program')}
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
                      {t('Thời gian', 'Period')}
                    </label>
                    <input
                      type="text"
                      value={newEduPeriod}
                      onChange={(e) => setNewEduPeriod(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="plate-btn-primary w-full py-2.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t('THÊM', 'ADD')}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.education.map((edu) => {
                    const isEditing = editingEdu?.id === edu.id;
                    return (
                      <div key={edu.id} className="px-4 py-3 text-sm">
                        {isEditing && editingEdu ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const ok = await runAction(
                                () =>
                                  api.updateEntity('education', edu.id, {
                                    institutionVi: editingEdu.institutionVi,
                                    institutionEn: editingEdu.institutionEn,
                                    programVi: editingEdu.programVi,
                                    programEn: editingEdu.programEn,
                                    period: editingEdu.period,
                                    gpa: editingEdu.gpa ?? null,
                                  }),
                                t('Đã cập nhật mục Học vấn M2.', 'Updated M2 Education.'),
                              );
                              if (ok) setEditingEdu(null);
                            }}
                            className="grid grid-cols-1 gap-3 md:grid-cols-12 items-end"
                          >
                            <div className="md:col-span-4">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Trường (VI)', 'Institution (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingEdu.institutionVi}
                                onChange={(e) =>
                                  setEditingEdu({
                                    ...editingEdu,
                                    institutionVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-4">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Chương trình (VI)', 'Program (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingEdu.programVi}
                                onChange={(e) =>
                                  setEditingEdu({
                                    ...editingEdu,
                                    programVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Thời gian', 'Period')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingEdu.period}
                                onChange={(e) =>
                                  setEditingEdu({
                                    ...editingEdu,
                                    period: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                GPA
                              </label>
                              <input
                                type="text"
                                value={editingEdu.gpa || ''}
                                onChange={(e) =>
                                  setEditingEdu({
                                    ...editingEdu,
                                    gpa: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12 flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={busy}
                                className="plate-btn-primary py-1.5 text-[11px]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {t('LƯU', 'SAVE')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingEdu(null)}
                                className="plate-btn-secondary py-1.5 text-[11px]"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t('HỦY', 'CANCEL')}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-medium">
                                {edu.institutionVi}
                              </span>
                              <span className="ml-2 font-mono text-xs text-plate-muted">
                                {edu.programVi} · {edu.period}
                                {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingEdu({ ...edu })}
                                className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:bg-plate-ink hover:text-plate-ground"
                              >
                                <Pencil className="h-3 w-3" />
                                {t('SỬA', 'EDIT')}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => api.deleteEntity('education', edu.id),
                                    t('Đã xóa mục Học vấn M2.', 'Deleted M2 Education.'),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t('XÓA', 'DELETE')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M3 SKILLS */}
            {tab === 'skills' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newSkillName.trim()) return;
                    const ok = await runAction(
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
                      t('Đã thêm kỹ năng M3 mới.', 'Added M3 Skill.'),
                    );
                    if (ok) setNewSkillName('');
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      {t('Tên kỹ năng mới', 'New Skill Name')}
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
                      {t('Miền TT 02/2025', 'Circular 02/2025 Domain')}
                    </label>
                    <select
                      value={newSkillDomain}
                      onChange={(e) =>
                        setNewSkillDomain(e.target.value as DigitalDomain)
                      }
                      className="plate-input"
                    >
                      {DOMAIN_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {lang === 'vi' ? opt.labelVi : opt.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      {t('Mức độ (%)', 'Score (%)')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={newSkillScore}
                      onChange={(e) => setNewSkillScore(Number(e.target.value))}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="plate-btn-primary w-full py-2.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t('THÊM', 'ADD')}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.skills.map((s) => {
                    const isEditing = editingSkill?.id === s.id;
                    return (
                      <div key={s.id} className="px-4 py-3 text-sm">
                        {isEditing && editingSkill ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const ok = await runAction(
                                () =>
                                  api.updateEntity('skills', s.id, {
                                    name: editingSkill.name,
                                    digitalDomain: editingSkill.digitalDomain,
                                    proficiency: Number(editingSkill.proficiency),
                                    levelLabelVi: editingSkill.levelLabelVi,
                                    evidenceNoteVi: editingSkill.evidenceNoteVi,
                                  }),
                                t(
                                  `Đã cập nhật kỹ năng "${editingSkill.name}".`,
                                  `Updated skill "${editingSkill.name}".`,
                                ),
                              );
                              if (ok) setEditingSkill(null);
                            }}
                            className="grid grid-cols-1 gap-3 md:grid-cols-12 items-end"
                          >
                            <div className="md:col-span-4">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tên kỹ năng', 'Skill Name')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingSkill.name}
                                onChange={(e) =>
                                  setEditingSkill({
                                    ...editingSkill,
                                    name: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Miền năng lực', 'Domain')}
                              </label>
                              <select
                                value={editingSkill.digitalDomain}
                                onChange={(e) =>
                                  setEditingSkill({
                                    ...editingSkill,
                                    digitalDomain: e.target.value as DigitalDomain,
                                  })
                                }
                                className="plate-input text-xs"
                              >
                                {DOMAIN_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {lang === 'vi' ? opt.labelVi : opt.labelEn}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Mức độ (%)', 'Score (%)')}
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                required
                                value={editingSkill.proficiency}
                                onChange={(e) =>
                                  setEditingSkill({
                                    ...editingSkill,
                                    proficiency: Number(e.target.value),
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Nhãn mức độ', 'Level Label')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingSkill.levelLabelVi}
                                onChange={(e) =>
                                  setEditingSkill({
                                    ...editingSkill,
                                    levelLabelVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Ghi chú minh chứng', 'Evidence Note')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingSkill.evidenceNoteVi}
                                onChange={(e) =>
                                  setEditingSkill({
                                    ...editingSkill,
                                    evidenceNoteVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12 flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={busy}
                                className="plate-btn-primary py-1.5 text-[11px]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {t('LƯU', 'SAVE')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSkill(null)}
                                className="plate-btn-secondary py-1.5 text-[11px]"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t('HỦY', 'CANCEL')}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-medium">{s.name}</span>
                              <span className="ml-2 font-mono text-xs text-plate-muted">
                                {s.digitalDomain} · {s.proficiency}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingSkill({ ...s })}
                                className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:bg-plate-ink hover:text-plate-ground"
                              >
                                <Pencil className="h-3 w-3" />
                                {t('SỬA', 'EDIT')}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => api.deleteEntity('skills', s.id),
                                    t(
                                      `Đã xóa kỹ năng "${s.name}".`,
                                      `Deleted skill "${s.name}".`,
                                    ),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t('XÓA', 'DELETE')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M4 PROJECTS */}
            {tab === 'projects' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newProjectTitle.trim() || !newProjectSlug.trim()) return;
                    const ok = await runAction(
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
                      t('Đã thêm dự án M4 mới.', 'Added M4 Project.'),
                    );
                    if (ok) {
                      setNewProjectTitle('');
                      setNewProjectSlug('');
                    }
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      {t('Tên dự án mới', 'New Project Title')}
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
                      {t('Thời gian', 'Period')}
                    </label>
                    <input
                      type="text"
                      value={newProjectPeriod}
                      onChange={(e) => setNewProjectPeriod(e.target.value)}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="plate-btn-primary w-full py-2.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t('THÊM', 'ADD')}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.projects.map((p) => {
                    const isEditing = editingProject?.id === p.id;
                    return (
                      <div key={p.id} className="px-4 py-3 text-sm">
                        {isEditing && editingProject ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const ok = await runAction(
                                () =>
                                  api.updateEntity('projects', p.id, {
                                    titleVi: editingProject.titleVi,
                                    period: editingProject.period,
                                    status: editingProject.status,
                                    roleVi: editingProject.roleVi,
                                    solutionVi: editingProject.solutionVi,
                                    impactVi: editingProject.impactVi,
                                    repoUrl: editingProject.repoUrl || null,
                                    liveUrl: editingProject.liveUrl || null,
                                  }),
                                t(
                                  `Đã cập nhật dự án "${editingProject.titleVi}".`,
                                  `Updated project "${editingProject.titleVi}".`,
                                ),
                              );
                              if (ok) setEditingProject(null);
                            }}
                            className="grid grid-cols-1 gap-3 md:grid-cols-12"
                          >
                            <div className="md:col-span-5">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tên dự án (VI)', 'Project Title (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingProject.titleVi}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    titleVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Vai trò (VI)', 'Role (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingProject.roleVi}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    roleVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Trạng thái', 'Status')}
                              </label>
                              <select
                                value={editingProject.status}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    status: e.target.value as ProjectStatus,
                                  })
                                }
                                className="plate-input text-xs"
                              >
                                <option value="COMPLETED">COMPLETED</option>
                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                              </select>
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Thời gian', 'Period')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingProject.period}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    period: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-6">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Giải pháp (VI)', 'Solution (VI)')}
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editingProject.solutionVi}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    solutionVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-6">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Kết quả (VI)', 'Outcome (VI)')}
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editingProject.impactVi}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    impactVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-6">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                GitHub Repo URL
                              </label>
                              <input
                                type="text"
                                value={editingProject.repoUrl || ''}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    repoUrl: e.target.value,
                                  })
                                }
                                className="plate-input font-mono text-xs"
                              />
                            </div>
                            <div className="md:col-span-6">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                Live Demo URL
                              </label>
                              <input
                                type="text"
                                value={editingProject.liveUrl || ''}
                                onChange={(e) =>
                                  setEditingProject({
                                    ...editingProject,
                                    liveUrl: e.target.value,
                                  })
                                }
                                className="plate-input font-mono text-xs"
                              />
                            </div>
                            <div className="md:col-span-12 flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={busy}
                                className="plate-btn-primary py-1.5 text-[11px]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {t('LƯU', 'SAVE')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProject(null)}
                                className="plate-btn-secondary py-1.5 text-[11px]"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t('HỦY', 'CANCEL')}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-medium">{p.titleVi}</span>
                              <span className="ml-2 font-mono text-xs text-plate-muted">
                                [{p.status}] · {p.period}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingProject({ ...p })}
                                className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:bg-plate-ink hover:text-plate-ground"
                              >
                                <Pencil className="h-3 w-3" />
                                {t('SỬA', 'EDIT')}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => api.deleteEntity('projects', p.id),
                                    t(
                                      `Đã xóa dự án "${p.titleVi}".`,
                                      `Deleted project "${p.titleVi}".`,
                                    ),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t('XÓA', 'DELETE')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M5 ACHIEVEMENTS */}
            {tab === 'achievements' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newAchCode.trim() || !newAchTitle.trim()) return;
                    const ok = await runAction(
                      () =>
                        api.createEntity('achievements', {
                          verificationCode: newAchCode.trim().toUpperCase(),
                          titleVi: newAchTitle.trim(),
                          titleEn: newAchTitle.trim(),
                          issuerVi: newAchIssuer.trim() || 'UTE – ĐH Đà Nẵng',
                          issuerEn:
                            newAchIssuer.trim() || 'UTE – University of Danang',
                          issueDate: '2026',
                          category: 'CERTIFICATE',
                          digitalDomain: 'SAFETY',
                          descriptionVi:
                            'Minh chứng mới tạo ở trạng thái PENDING chờ Verifier ký Ed25519.',
                          descriptionEn:
                            'Newly submitted credential awaiting Verifier Ed25519 signature.',
                        }),
                      t(
                        'Đã tạo minh chứng mới ở trạng thái PENDING.',
                        'Created new PENDING credential.',
                      ),
                    );
                    if (ok) {
                      setNewAchCode('');
                      setNewAchTitle('');
                      setNewAchIssuer('');
                    }
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      {t('Mã xác thực', 'Verification Code')}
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
                      {t('Tên thành tích / chứng chỉ', 'Achievement Title')}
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
                      {t('Đơn vị cấp', 'Issuer')}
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
                    <button
                      type="submit"
                      disabled={busy}
                      className="plate-btn-primary w-full py-2.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t('THÊM', 'ADD')}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.achievements.map((a) => {
                    const isEditing = editingAch?.id === a.id;
                    return (
                      <div key={a.id} className="px-4 py-3 text-sm">
                        {isEditing && editingAch ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const coreChanged =
                                editingAch.verificationCode !==
                                  a.verificationCode ||
                                editingAch.titleVi !== a.titleVi ||
                                editingAch.issuerVi !== a.issuerVi ||
                                editingAch.issueDate !== a.issueDate;
                              const ok = await runAction(
                                () =>
                                  api.updateEntity('achievements', a.id, {
                                    verificationCode: editingAch.verificationCode
                                      .trim()
                                      .toUpperCase(),
                                    titleVi: editingAch.titleVi,
                                    issuerVi: editingAch.issuerVi,
                                    issueDate: editingAch.issueDate,
                                    descriptionVi: editingAch.descriptionVi,
                                  }),
                                coreChanged &&
                                  a.verificationStatus === 'VERIFIED'
                                  ? t(
                                      `Đã cập nhật ${editingAch.verificationCode}. Vì thông tin cốt lõi thay đổi, trạng thái tự động đưa về PENDING để chống làm giả sau khi ký.`,
                                      `Updated ${editingAch.verificationCode}. Core fields changed — status auto-reset to PENDING for anti-tamper protection.`,
                                    )
                                  : t(
                                      `Đã cập nhật minh chứng ${editingAch.verificationCode}.`,
                                      `Updated credential ${editingAch.verificationCode}.`,
                                    ),
                              );
                              if (ok) setEditingAch(null);
                            }}
                            className="grid grid-cols-1 gap-3 md:grid-cols-12"
                          >
                            {a.verificationStatus === 'VERIFIED' && (
                              <div className="md:col-span-12 border border-plate-amber bg-plate-warm px-3 py-2 font-mono text-[11px] text-plate-amber">
                                {t(
                                  'Cơ chế chống làm giả: Thay đổi mã xác thực, tên, đơn vị cấp hoặc ngày cấp của minh chứng ĐÃ KÝ sẽ tự động xóa chữ ký Ed25519 và đưa về PENDING.',
                                  'Anti-tamper guard: Modifying code, title, issuer, or date on a VERIFIED credential automatically revokes its Ed25519 signature back to PENDING.',
                                )}
                              </div>
                            )}
                            <div className="md:col-span-3">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Mã xác thực', 'Code')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingAch.verificationCode}
                                onChange={(e) =>
                                  setEditingAch({
                                    ...editingAch,
                                    verificationCode: e.target.value,
                                  })
                                }
                                className="plate-input font-mono text-xs uppercase"
                              />
                            </div>
                            <div className="md:col-span-4">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tên thành tích (VI)', 'Title (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingAch.titleVi}
                                onChange={(e) =>
                                  setEditingAch({
                                    ...editingAch,
                                    titleVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Đơn vị cấp (VI)', 'Issuer (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingAch.issuerVi}
                                onChange={(e) =>
                                  setEditingAch({
                                    ...editingAch,
                                    issuerVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Ngày cấp', 'Issue Date')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingAch.issueDate}
                                onChange={(e) =>
                                  setEditingAch({
                                    ...editingAch,
                                    issueDate: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Mô tả (VI)', 'Description (VI)')}
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editingAch.descriptionVi}
                                onChange={(e) =>
                                  setEditingAch({
                                    ...editingAch,
                                    descriptionVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12 flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={busy}
                                className="plate-btn-primary py-1.5 text-[11px]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {t('LƯU', 'SAVE')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingAch(null)}
                                className="plate-btn-secondary py-1.5 text-[11px]"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t('HỦY', 'CANCEL')}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-mono text-xs mr-2">
                                {a.verificationCode}
                              </span>
                              <span className="font-medium">{a.titleVi}</span>
                              <span className="ml-2 font-mono text-[11px] uppercase text-plate-muted">
                                [{a.verificationStatus}]
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingAch({ ...a })}
                                className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:bg-plate-ink hover:text-plate-ground"
                              >
                                <Pencil className="h-3 w-3" />
                                {t('SỬA', 'EDIT')}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => api.deleteEntity('achievements', a.id),
                                    t(
                                      `Đã xóa minh chứng ${a.verificationCode}.`,
                                      `Deleted credential ${a.verificationCode}.`,
                                    ),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t('XÓA', 'DELETE')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M6 EXPERIENCES */}
            {tab === 'experiences' && user.role === 'ADMIN' && portfolio && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newExpTitle.trim()) return;
                    const ok = await runAction(
                      () =>
                        api.createEntity('experiences', {
                          titleVi: newExpTitle.trim(),
                          titleEn: newExpTitle.trim(),
                          organizationVi:
                            newExpOrg.trim() || 'UTE – ĐH Đà Nẵng',
                          organizationEn:
                            newExpOrg.trim() || 'UTE – University of Danang',
                          type: 'WORK',
                          period: String(newExpYear),
                          year: Number(newExpYear),
                          summaryVi:
                            'Hoạt động / kinh nghiệm được thêm từ trang Quản trị.',
                          summaryEn: 'Experience added via Admin console.',
                          highlightsVi: ['Đóng góp thực tế và minh chứng cụ thể.'],
                          highlightsEn: ['Verified practical contribution.'],
                        }),
                      t('Đã thêm kinh nghiệm M6.', 'Added M6 Experience.'),
                    );
                    if (ok) {
                      setNewExpTitle('');
                      setNewExpOrg('');
                    }
                  }}
                  className="grid grid-cols-1 gap-3 md:grid-cols-12 border border-plate-hairline bg-white/55 p-4 items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                      {t('Tiêu đề hoạt động / kinh nghiệm', 'Experience Title')}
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
                      {t('Tổ chức', 'Organization')}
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
                      {t('Năm', 'Year')}
                    </label>
                    <input
                      type="number"
                      min={2015}
                      max={2035}
                      value={newExpYear}
                      onChange={(e) => setNewExpYear(Number(e.target.value))}
                      className="plate-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="plate-btn-primary w-full py-2.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t('THÊM', 'ADD')}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {portfolio.experiences.map((exp) => {
                    const isEditing = editingExp?.id === exp.id;
                    return (
                      <div key={exp.id} className="px-4 py-3 text-sm">
                        {isEditing && editingExp ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const ok = await runAction(
                                () =>
                                  api.updateEntity('experiences', exp.id, {
                                    titleVi: editingExp.titleVi,
                                    organizationVi: editingExp.organizationVi,
                                    period: editingExp.period,
                                    year: Number(editingExp.year),
                                    summaryVi: editingExp.summaryVi,
                                  }),
                                t('Đã cập nhật mục M6.', 'Updated M6 Experience.'),
                              );
                              if (ok) setEditingExp(null);
                            }}
                            className="grid grid-cols-1 gap-3 md:grid-cols-12"
                          >
                            <div className="md:col-span-5">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tiêu đề (VI)', 'Title (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingExp.titleVi}
                                onChange={(e) =>
                                  setEditingExp({
                                    ...editingExp,
                                    titleVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tổ chức (VI)', 'Organization (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingExp.organizationVi}
                                onChange={(e) =>
                                  setEditingExp({
                                    ...editingExp,
                                    organizationVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Thời gian', 'Period')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingExp.period}
                                onChange={(e) =>
                                  setEditingExp({
                                    ...editingExp,
                                    period: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Năm', 'Year')}
                              </label>
                              <input
                                type="number"
                                min={2015}
                                max={2035}
                                required
                                value={editingExp.year}
                                onChange={(e) =>
                                  setEditingExp({
                                    ...editingExp,
                                    year: Number(e.target.value),
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12">
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tóm tắt (VI)', 'Summary (VI)')}
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editingExp.summaryVi}
                                onChange={(e) =>
                                  setEditingExp({
                                    ...editingExp,
                                    summaryVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="md:col-span-12 flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={busy}
                                className="plate-btn-primary py-1.5 text-[11px]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {t('LƯU', 'SAVE')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingExp(null)}
                                className="plate-btn-secondary py-1.5 text-[11px]"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t('HỦY', 'CANCEL')}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-mono text-xs mr-2">
                                {exp.year}
                              </span>
                              <span className="font-medium">{exp.titleVi}</span>
                              <span className="ml-2 font-mono text-xs text-plate-muted">
                                · {exp.organizationVi}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingExp({ ...exp })}
                                className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:bg-plate-ink hover:text-plate-ground"
                              >
                                <Pencil className="h-3 w-3" />
                                {t('SỬA', 'EDIT')}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      api.deleteEntity('experiences', exp.id),
                                    t('Đã xóa mục M6.', 'Deleted M6 Experience.'),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t('XÓA', 'DELETE')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: M7 JOURNAL (Published + Drafts) */}
            {tab === 'posts' && user.role === 'ADMIN' && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newPostTitle.trim() || !newPostSlug.trim()) return;
                    const ok = await runAction(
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
                          published: newPostPublished,
                        }),
                      newPostPublished
                        ? t('Đã đăng bài viết M7 mới.', 'Published new M7 post.')
                        : t('Đã lưu bản nháp M7 mới.', 'Saved new M7 draft.'),
                    );
                    if (ok) {
                      setNewPostTitle('');
                      setNewPostSlug('');
                      setNewPostContent('');
                    }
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
                      placeholder={t('Tiêu đề bài viết M7', 'M7 Journal Title')}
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
                    placeholder={t(
                      'Nội dung chia sẻ kiến thức...',
                      'Engineering note content...',
                    )}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 font-mono text-xs text-plate-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPostPublished}
                        onChange={(e) => setNewPostPublished(e.target.checked)}
                      />
                      {t('Xuất bản công khai ngay', 'Publish publicly now')}
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="plate-btn-primary py-2"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {newPostPublished
                        ? t('ĐĂNG BÀI M7', 'PUBLISH M7 POST')
                        : t('LƯU BẢN NHÁP', 'SAVE DRAFT')}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-plate-hairline border border-plate-hairline bg-white/45">
                  {adminPosts.map((post) => {
                    const isEditing = editingPost?.id === post.id;
                    return (
                      <div key={post.id} className="px-4 py-3 text-sm">
                        {isEditing && editingPost ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const ok = await runAction(
                                () =>
                                  api.updateEntity('posts', post.id, {
                                    titleVi: editingPost.titleVi,
                                    excerptVi: editingPost.excerptVi,
                                    contentVi: editingPost.contentVi,
                                    published: editingPost.published,
                                  }),
                                t('Đã cập nhật bài viết M7.', 'Updated M7 post.'),
                              );
                              if (ok) setEditingPost(null);
                            }}
                            className="space-y-3"
                          >
                            <div>
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tiêu đề (VI)', 'Title (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingPost.titleVi}
                                onChange={(e) =>
                                  setEditingPost({
                                    ...editingPost,
                                    titleVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div>
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Tóm tắt (VI)', 'Excerpt (VI)')}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingPost.excerptVi}
                                onChange={(e) =>
                                  setEditingPost({
                                    ...editingPost,
                                    excerptVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div>
                              <label className="block font-mono text-[10px] uppercase text-plate-muted mb-1">
                                {t('Nội dung (VI)', 'Content (VI)')}
                              </label>
                              <textarea
                                rows={4}
                                required
                                value={editingPost.contentVi}
                                onChange={(e) =>
                                  setEditingPost({
                                    ...editingPost,
                                    contentVi: e.target.value,
                                  })
                                }
                                className="plate-input text-xs"
                              />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingPost.published}
                                  onChange={(e) =>
                                    setEditingPost({
                                      ...editingPost,
                                      published: e.target.checked,
                                    })
                                  }
                                />
                                {t('Hiển thị công khai', 'Published publicly')}
                              </label>
                              <div className="flex items-center gap-2">
                                <button
                                  type="submit"
                                  disabled={busy}
                                  className="plate-btn-primary py-1.5 text-[11px]"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  {t('LƯU', 'SAVE')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPost(null)}
                                  className="plate-btn-secondary py-1.5 text-[11px]"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  {t('HỦY', 'CANCEL')}
                                </button>
                              </div>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-medium">{post.titleVi}</span>
                              <span
                                className={`ml-2 border px-2 py-0.5 font-mono text-[10px] uppercase ${
                                  post.published
                                    ? 'border-plate-verified text-plate-verified'
                                    : 'border-plate-amber text-plate-amber'
                                }`}
                              >
                                {post.published
                                  ? t('ĐÃ XUẤT BẢN', 'PUBLISHED')
                                  : t('BẢN NHÁP', 'DRAFT')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      api.updateEntity('posts', post.id, {
                                        published: !post.published,
                                      }),
                                    post.published
                                      ? t(
                                          'Đã chuyển bài viết về bản nháp.',
                                          'Moved post to draft.',
                                        )
                                      : t(
                                          'Đã xuất bản bài viết ra trang công khai.',
                                          'Published post to public dashboard.',
                                        ),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-hairline px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:border-plate-ink"
                              >
                                {post.published ? (
                                  <EyeOff className="h-3 w-3" />
                                ) : (
                                  <Eye className="h-3 w-3" />
                                )}
                                {post.published
                                  ? t('ẨN NHÁP', 'UNPUBLISH')
                                  : t('XUẤT BẢN', 'PUBLISH')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPost({ ...post })}
                                className="inline-flex items-center gap-1 border border-plate-ink px-2.5 py-1 font-mono text-[10px] uppercase text-plate-ink hover:bg-plate-ink hover:text-plate-ground"
                              >
                                <Pencil className="h-3 w-3" />
                                {t('SỬA', 'EDIT')}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => api.deleteEntity('posts', post.id),
                                    t('Đã xóa bài viết M7.', 'Deleted M7 post.'),
                                  )
                                }
                                className="inline-flex items-center gap-1 border border-plate-vermilion px-2.5 py-1 font-mono text-[10px] uppercase text-plate-vermilion hover:bg-plate-vermilion hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t('XÓA', 'DELETE')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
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
                              t(
                                `Đã ký số Ed25519 thành công cho ${ach.verificationCode}.`,
                                `Signed ${ach.verificationCode} with Ed25519.`,
                              ),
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
                              t(
                                `Đã thu hồi chứng thực ${ach.verificationCode}.`,
                                `Revoked credential ${ach.verificationCode}.`,
                              ),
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
                          {new Date(log.createdAt).toLocaleString(
                            lang === 'vi' ? 'vi-VN' : 'en-US',
                          )}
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
