import type {
  Achievement,
  AuditLogItem,
  AuthUser,
  BlogPost,
  HealthPayload,
  PortfolioPayload,
  TamperCheckResponse,
  VerificationResponse,
} from '../types/portfolio';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(
  /\/$/,
  '',
);

const TOKEN_STORAGE_KEY = 'eportfolio_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = false,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as {
        message?: string | string[];
      };
      if (Array.isArray(errBody.message)) {
        message = errBody.message.join('; ');
      } else if (typeof errBody.message === 'string') {
        message = errBody.message;
      }
    } catch {
      // Fallback to status message
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function getCvDownloadUrl(lang: 'vi' | 'en'): string {
  return `${API_BASE}/cv/pdf?lang=${lang}`;
}

export async function sha256FileBrowser(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const api = {
  getPortfolio: () => request<PortfolioPayload>('/portfolio'),
  getHealth: () => request<HealthPayload>('/health'),
  getVerification: (code: string) =>
    request<VerificationResponse>(`/verify/${encodeURIComponent(code)}`),
  checkHash: (code: string, sha256: string) =>
    request<TamperCheckResponse>(
      `/verify/${encodeURIComponent(code)}/check-hash`,
      {
        method: 'POST',
        body: JSON.stringify({ sha256 }),
      },
    ),
  checkFile: (code: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<TamperCheckResponse>(
      `/verify/${encodeURIComponent(code)}/check-file`,
      {
        method: 'POST',
        body: formData,
      },
    );
  },
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<AuthUser>('/auth/me', {}, true),

  // Admin CRUD
  updateProfile: (payload: Record<string, unknown>) =>
    request('/admin/profile', { method: 'PATCH', body: JSON.stringify(payload) }, true),
  createEntity: (resource: string, payload: Record<string, unknown>) =>
    request(
      `/admin/${resource}`,
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateEntity: (
    resource: string,
    id: string,
    payload: Record<string, unknown>,
  ) =>
    request(
      `/admin/${resource}/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true,
    ),
  deleteEntity: (resource: string, id: string) =>
    request(
      `/admin/${resource}/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    ),
  listAdminPosts: () => request<BlogPost[]>('/admin/posts', {}, true),
  getAuditLogs: () => request<AuditLogItem[]>('/admin/audit-logs', {}, true),
  resetDemo: () =>
    request<{ resetAt: string; counts: Record<string, number> }>(
      '/admin/reset-demo',
      { method: 'POST' },
      true,
    ),

  // Verifier actions
  getVerifierQueue: () =>
    request<Achievement[]>('/verifier/queue', {}, true),
  verifyAchievement: (id: string, note: string) =>
    request<Achievement>(
      `/verifier/achievements/${encodeURIComponent(id)}/verify`,
      { method: 'POST', body: JSON.stringify({ note }) },
      true,
    ),
  revokeAchievement: (id: string, note: string) =>
    request<Achievement>(
      `/verifier/achievements/${encodeURIComponent(id)}/revoke`,
      { method: 'POST', body: JSON.stringify({ note }) },
      true,
    ),
};
