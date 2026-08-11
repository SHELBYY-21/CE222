export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const AUTH_TOKEN_KEY = 'ce-empire-token';
export const AUTH_FLAG_KEY = 'ce-empire-auth';

function getBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
  }
  return '';
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    sessionStorage.setItem(AUTH_FLAG_KEY, '1');
  } else {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_FLAG_KEY);
  }
}

export function useRemoteData(): boolean {
  return import.meta.env.VITE_USE_LOCAL_DATA !== 'true';
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = true, ...init } = options;
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');

  if (auth) {
    const token = getAuthToken();
    if (!token) throw new ApiError(401, 'Not authenticated', 'UNAUTHORIZED');
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${getBaseUrl()}${path}`, { ...init, headers });
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      res.status,
      (body as { error?: string }).error ?? res.statusText,
      (body as { code?: string }).code
    );
  }

  return body as T;
}

export async function loginRemote(username: string, password: string) {
  const result = await apiRequest<{
    token: string;
    user: { id: string; username: string };
  }>('/api/auth', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ action: 'login', username, password }),
  });
  setAuthToken(result.token);
  return result;
}

export async function logoutRemote() {
  try {
    await apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'logout' }),
    });
  } finally {
    setAuthToken(null);
  }
}

export async function dataApi<T>(payload: Record<string, unknown>): Promise<T> {
  return apiRequest<T>('/api/data-api', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function checkHealth(): Promise<{ ok: boolean; database?: string }> {
  return apiRequest('/api/health', { method: 'GET', auth: false });
}
