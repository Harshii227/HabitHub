import {
  apiFetch,
  getStoredRefreshToken,
  refreshSession,
  setAccessToken,
  setStoredRefreshToken,
} from './apiClient.js';

export const registerUser = async (payload) => {
  const data = await apiFetch('/auth/register', {
    method: 'POST',
    body: payload,
  });
  setAccessToken(data.accessToken);
  if (data.refreshToken) {
    setStoredRefreshToken(data.refreshToken);
  }
  return data;
};

export const loginUser = async (payload) => {
  const rememberMe = payload.rememberMe !== false;
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: {
      email: payload.email,
      password: payload.password,
      rememberMe,
    },
  });
  setAccessToken(data.accessToken);
  if (data.refreshToken) {
    setStoredRefreshToken(data.refreshToken, rememberMe);
  }
  return data;
};

export const logoutUser = async () => {
  const fallbackToken = getStoredRefreshToken();
  try {
    await apiFetch(
      '/auth/logout',
      {
        method: 'POST',
        body: fallbackToken ? { refreshToken: fallbackToken } : {},
      },
      false
    );
  } finally {
    setAccessToken(null);
    setStoredRefreshToken(null);
  }
};

export const restoreAuthSession = async () => {
  return refreshSession();
};

export const fetchCurrentUser = async () => {
  return apiFetch('/auth/me');
};

export const updateUserProfile = async (payload) => {
  return apiFetch('/auth/profile', {
    method: 'PUT',
    body: payload,
  });
};
