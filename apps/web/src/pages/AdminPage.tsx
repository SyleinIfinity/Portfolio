import { useCallback, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { api, getStoredToken, setStoredToken } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { usePortfolio } from '../lib/portfolio-context';
import { FullContainer, HatchedDivider } from '../components/layout/Layout';
import { AdminLoginForm } from '../features/admin/AdminLoginForm';
import { AdminSidebar } from '../features/admin/AdminSidebar';
import { AuditLogTable } from '../features/admin/AuditLogTable';
import type { AdminTab } from '../features/admin/constants';
import { CredentialsManager } from '../features/admin/CredentialsManager';
import { DangerZoneReset } from '../features/admin/DangerZoneReset';
import { EducationManager } from '../features/admin/EducationManager';
import { ExperiencesManager } from '../features/admin/ExperiencesManager';
import { MediaManager } from '../features/admin/MediaManager';
import { PostsManager } from '../features/admin/PostsManager';
import { ProfileEditor } from '../features/admin/ProfileEditor';
import { ProjectsManager } from '../features/admin/ProjectsManager';
import { SkillsManager } from '../features/admin/SkillsManager';
import { VerifierQueuePanel } from '../features/admin/VerifierQueuePanel';
import type {
  Achievement,
  AuditLogItem,
  AuthUser,
  BlogPost,
  PortfolioPayload,
} from '../types/portfolio';

export function AdminPage() {
  const { t } = useI18n();
  const { refresh: refreshGlobal } = usePortfolio();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioPayload | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [queue, setQueue] = useState<Achievement[]>([]);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [tab, setTab] = useState<AdminTab>('profile');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async (u: AuthUser) => {
    const [p, q] = await Promise.all([
      api.getPortfolio(),
      api.getVerifierQueue().catch(() => []),
    ]);
    setPortfolio(p);
    setQueue(q);
    if (u.role === 'ADMIN') {
      const [l, bp] = await Promise.all([
        api.getAuditLogs().catch(() => []),
        api.listAdminPosts().catch(() => p.blogPosts),
      ]);
      setLogs(l);
      setPosts(bp);
    } else {
      setTab('verifier');
    }
  }, []);

  useEffect(() => {
    if (!getStoredToken()) return;
    api
      .me()
      .then(async (u) => {
        setUser(u);
        await loadData(u);
      })
      .catch(() => setStoredToken(null));
  }, [loadData]);

  const runAction = async (
    fn: () => Promise<unknown>,
    msg: string,
  ): Promise<boolean> => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      if (user) await loadData(user);
      await refreshGlobal();
      setStatusMsg(msg);
      return true;
    } catch (err) {
      setStatusMsg(`Error: ${(err as Error).message}`);
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <AdminLoginForm
        onSuccess={async (u) => {
          setUser(u);
          await loadData(u);
        }}
      />
    );
  }

  return (
    <div className="w-full">
      <FullContainer className="py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {user.role === 'ADMIN'
                ? t('Quản trị Portfolio', 'Portfolio Admin')
                : t('Hàng đợi Xác thực', 'Verification Console')}
            </h1>
            <p className="mt-0.5 text-xs text-muted">
              {user.name} · {user.email} · <span className="font-mono">{user.role}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStoredToken(null);
              setUser(null);
              setStatusMsg(null);
            }}
            className="btn-secondary py-1.5"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('Đăng xuất', 'Sign out')}
          </button>
        </div>

        {statusMsg && (
          <div
            role="status"
            className={`mt-4 rounded-lg border px-4 py-2.5 text-xs font-medium ${
              statusMsg.startsWith('Error:')
                ? 'border-danger/30 bg-danger/10 text-danger'
                : 'border-verified/30 bg-verified/10 text-verified'
            }`}
          >
            {statusMsg}
          </div>
        )}
      </FullContainer>

      <HatchedDivider />

      <FullContainer className="py-7">
        <div className="flex flex-col gap-6 lg:flex-row">
          <AdminSidebar role={user.role} activeTab={tab} onSelect={setTab} />
          <div className="min-w-0 flex-1">
            {tab === 'profile' && user.role === 'ADMIN' && portfolio && (
              <ProfileEditor profile={portfolio.profile} busy={busy} runAction={runAction} />
            )}
            {tab === 'media' && user.role === 'ADMIN' && (
              <MediaManager
                busy={busy}
                runAction={runAction}
                projectSlugs={portfolio?.projects?.map((p) => p.slug) || []}
              />
            )}
            {tab === 'education' && user.role === 'ADMIN' && portfolio && (
              <EducationManager items={portfolio.education} busy={busy} runAction={runAction} />
            )}
            {tab === 'skills' && user.role === 'ADMIN' && portfolio && (
              <SkillsManager items={portfolio.skills} busy={busy} runAction={runAction} />
            )}
            {tab === 'projects' && user.role === 'ADMIN' && portfolio && (
              <ProjectsManager items={portfolio.projects} busy={busy} runAction={runAction} />
            )}
            {tab === 'achievements' && user.role === 'ADMIN' && portfolio && (
              <CredentialsManager items={portfolio.achievements} busy={busy} runAction={runAction} />
            )}
            {tab === 'experiences' && user.role === 'ADMIN' && portfolio && (
              <ExperiencesManager items={portfolio.experiences} busy={busy} runAction={runAction} />
            )}
            {tab === 'posts' && user.role === 'ADMIN' && (
              <PostsManager items={posts} busy={busy} runAction={runAction} />
            )}
            {tab === 'verifier' && (
              <VerifierQueuePanel queue={queue} role={user.role} busy={busy} runAction={runAction} />
            )}
            {tab === 'audit' && user.role === 'ADMIN' && <AuditLogTable logs={logs} />}
            {user.role === 'ADMIN' && (
              <DangerZoneReset busy={busy} runAction={runAction} />
            )}
          </div>
        </div>
      </FullContainer>
    </div>
  );
}
