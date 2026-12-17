'use client';

// In-memory short-lived access token (never stored in localStorage)
let inMemoryAccessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

/**
 * Fetch wrapper with automatic silent token refresh on 401 Unauthorized
 * and returnUrl preservation on session expiration.
 */
export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  if (inMemoryAccessToken) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  const res = await fetch(input, { ...init, headers });
  if (res.status !== 401) return res;

  // Attempt silent refresh using httpOnly refresh cookie
  const refreshRes = await fetch('/api/auth/refresh', { method: 'POST' });
  if (refreshRes.ok) {
    const data = (await refreshRes.json()) as { accessToken?: string };
    if (data.accessToken) {
      setAccessToken(data.accessToken);
      headers.set('Authorization', `Bearer ${data.accessToken}`);
      return fetch(input, { ...init, headers });
    }
  }

  // Session expired: preserve intended URL and redirect to login
  if (typeof window !== 'undefined') {
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/auth/login-v1?returnUrl=${returnUrl}`;
  }
  return res;
}
