import React, { useState } from 'react';
import { api, setStoredToken } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { AuthUser } from '../../types/portfolio';

export function AdminLoginForm({
  onSuccess,
}: {
  onSuccess: (user: AuthUser) => Promise<void>;
}) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.login(email, password);
      setStoredToken(res.accessToken);
      setPassword('');
      await onSuccess(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full px-4 py-16 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-sm rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <h1 className="text-xl font-semibold text-ink">
          {t('Đăng nhập quản trị', 'Sign in')}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {t(
            'Quản lý nội dung, thư viện media hoặc xác thực chứng chỉ.',
            'Manage content, media assets, or verify credentials.',
          )}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
              placeholder="name@domain"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              {t('Mật khẩu', 'Password')}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
              placeholder="••••••••••••"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
              {error}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? t('Đang đăng nhập...', 'Signing in...') : t('Đăng nhập', 'Sign in')}
          </button>
        </form>
      </div>
    </div>
  );
}
