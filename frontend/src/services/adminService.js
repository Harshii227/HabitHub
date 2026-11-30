import { apiFetch, getLocalDateString } from './apiClient.js';

export const fetchAdminStats = async () => {
  const date = getLocalDateString();
  return apiFetch(`/admin/stats?date=${encodeURIComponent(date)}`);
};

export const fetchAdminUsers = async (params = {}) => {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set('search', params.search);
  if (params.role) searchParams.set('role', params.role);
  const qs = searchParams.toString();
  return apiFetch(`/admin/users${qs ? `?${qs}` : ''}`);
};

export const fetchAdminActivity = async (limit = 25) => {
  return apiFetch(`/admin/activity?limit=${limit}`);
};
