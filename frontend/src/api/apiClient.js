const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ACCESS_KEY = 'tf_access_token';
const REFRESH_KEY = 'tf_refresh_token';

export function getStoredTokens() {
  return {
    accessToken: localStorage.getItem(ACCESS_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(accessToken, refreshToken) {
  if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  const { refreshToken } = getStoredTokens();
  if (!refreshToken) throw new Error('No refresh token available');

  refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error('Session expired');
      const data = await res.json();
      setStoredTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export async function apiRequest(endpoint, options = {}, retry = true) {
  const { accessToken } = getStoredTokens();
  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && retry && !endpoint.startsWith('/auth/login')) {
    try {
      const newAccessToken = await refreshAccessToken();
      return apiRequest(
        endpoint,
        {
          ...options,
          headers: { ...headers, Authorization: `Bearer ${newAccessToken}` },
        },
        false
      );
    } catch {
      clearStoredTokens();
      window.dispatchEvent(new Event('tf:session-expired'));
      throw new Error('Session expired. Please sign in again.');
    }
  }

  const cacheStatus = response.headers.get('X-Cache');
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return { data, cacheStatus };
}
