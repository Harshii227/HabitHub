const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

let accessToken = null;
let refreshPromise = null;
let onSessionExpiredCallback = null;

export const getApiBase = () => API_BASE;

export const getLocalDateString = (dateObj = new Date()) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getLocalMonthString = (dateObj = new Date()) => {
  return getLocalDateString(dateObj).slice(0, 7);
};

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const setStoredRefreshToken = (token, rememberMe = true) => {
  localStorage.removeItem('habithub_rt');
  sessionStorage.removeItem('habithub_rt');
  if (token) {
    if (rememberMe) {
      localStorage.setItem('habithub_rt', token);
    } else {
      sessionStorage.setItem('habithub_rt', token);
    }
  }
};

export const getStoredRefreshToken = () =>
  localStorage.getItem('habithub_rt') || sessionStorage.getItem('habithub_rt');

export const isRememberMeEnabled = () => Boolean(localStorage.getItem('habithub_rt'));

export const setOnSessionExpired = (cb) => {
  onSessionExpiredCallback = cb;
};

/**
 * Refresh access token using httpOnly cookie and/or fallback refresh token.
 * Deduplicates concurrent refresh calls so token rotation never races.
 */
export const refreshSession = async () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const fallbackToken = getStoredRefreshToken();
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fallbackToken ? { refreshToken: fallbackToken } : {}),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.accessToken) {
        setAccessToken(null);
        setStoredRefreshToken(null);
        return null;
      }

      setAccessToken(data.accessToken);
      if (data.refreshToken) {
        const keepPersistent = Boolean(localStorage.getItem('habithub_rt')) || !sessionStorage.getItem('habithub_rt');
        setStoredRefreshToken(data.refreshToken, keepPersistent);
      }
      return data;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

/**
 * Core Fetch API wrapper with automatic JWT header and 401 refresh retry.
 */
export const apiFetch = async (endpoint, options = {}, retry = true) => {
  const { body, headers = {}, ...rest } = options;

  const requestHeaders = {
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (accessToken) {
    requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...rest,
      credentials: 'include',
      headers: requestHeaders,
      body: body !== undefined && !(body instanceof FormData) ? JSON.stringify(body) : body,
    });
  } catch {
    throw new Error(
      `Unable to reach the HabitHub server (${API_BASE}). Please ensure the backend is running on port 5000.`
    );
  }

  if (response.status === 401 && retry && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/register') && !endpoint.startsWith('/auth/refresh')) {
    const refreshed = await refreshSession();
    if (refreshed?.accessToken) {
      return apiFetch(endpoint, options, false);
    }
    if (onSessionExpiredCallback) {
      onSessionExpiredCallback();
    }
  }

  const data = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.',
  }));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};
