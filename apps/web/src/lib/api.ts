import type {
  Achievement,
  AuditLogItem,
  AuthUser,
  BlogPost,
  HealthPayload,
  MediaAsset,
  MediaCategory,
  PortfolioPayload,
  Project,
  TamperCheckResponse,
  VerificationResponse,
} from '../types/portfolio';

export const staticDemo = import.meta.env.VITE_STATIC_DEMO === 'true';

async function readDemo<T>(file: string): Promise<T> {
  const response = await fetch('/demo/' + file);
  if (!response.ok) throw new Error('Demo data unavailable');
  return response.json();
}

async function demoVerification(code: string) {
  const records = await readDemo<VerificationResponse[]>('records.json');
  const record = records.find(item => item.achievement.verificationCode === code);
  if (!record) throw new Error('Không tìm thấy mã / Code not found');
  return record;
}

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
  if (staticDemo) return `/demo/cv-${lang}.pdf`;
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
  getPortfolio: () => staticDemo
    ? readDemo<PortfolioPayload>('portfolio.json')
    : request<PortfolioPayload>('/portfolio'),
  getProjectBySlug: async (slug: string) => {
    if (!staticDemo) return request<Project>(`/projects/${encodeURIComponent(slug)}`);
    const { projects } = await readDemo<PortfolioPayload>('portfolio.json');
    const project = projects.find(item => item.slug === slug);
    if (!project) throw new Error('Không tìm thấy dự án / Project not found');
    return project;
  },
  getHealth: () => staticDemo ? Promise.resolve(null) : request<HealthPayload>('/health'),
  getVerification: (code: string) =>
    staticDemo ? demoVerification(code) : request<VerificationResponse>(`/verify/${encodeURIComponent(code)}`),
  checkHash: async (code: string, sha256: string): Promise<TamperCheckResponse> => {
    if (staticDemo) {
      const { achievement } = await demoVerification(code);
      const expectedHash = achievement.evidenceSha256.toLowerCase();
      const matched = sha256 === expectedHash;
      return {
        verificationCode: code, expectedHash, actualHash: sha256, matched,
        verdict: matched ? 'INTACT' : 'TAMPERED',
        checkedAt: new Date().toISOString(),
      };
    }
    return request<TamperCheckResponse>(
      `/verify/${encodeURIComponent(code)}/check-hash`,
      {
        method: 'POST',
        body: JSON.stringify({ sha256 }),
      },
    );
  },
  checkFile: (code: string, file: File) => {
    if (staticDemo) throw new Error('Web Crypto requires HTTPS');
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

  // Media library
  listMedia: (filter?: { category?: MediaCategory; folder?: string }) => {
    const params = new URLSearchParams();
    if (filter?.category) params.set('category', filter.category);
    if (filter?.folder) params.set('folder', filter.folder);
    const qs = params.toString();
    return request<MediaAsset[]>(qs ? `/media?${qs}` : '/media');
  },
  listAdminMedia: (filter?: { category?: MediaCategory; folder?: string }) => {
    const params = new URLSearchParams();
    if (filter?.category) params.set('category', filter.category);
    if (filter?.folder) params.set('folder', filter.folder);
    const qs = params.toString();
    return request<MediaAsset[]>(qs ? `/admin/media?${qs}` : '/admin/media', {}, true);
  },
  uploadMedia: (
    file: File,
    meta: {
      category?: MediaCategory;
      subFolder?: string;
      altVi?: string;
      altEn?: string;
    } = {},
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    if (meta.category) formData.append('category', meta.category);
    if (meta.subFolder) formData.append('subFolder', meta.subFolder);
    if (meta.altVi) formData.append('altVi', meta.altVi);
    if (meta.altEn) formData.append('altEn', meta.altEn);
    return request<MediaAsset>(
      '/admin/media/upload',
      { method: 'POST', body: formData },
      true,
    );
  },
  deleteMedia: (id: string) =>
    request<{ deleted: boolean; id: string; storagePath: string }>(
      `/admin/media/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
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
