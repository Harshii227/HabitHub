import { apiFetch, getLocalDateString } from './apiClient.js';

export const createCheckIn = async (habitId, date = getLocalDateString(), notes = '') => {
  return apiFetch('/checkins', {
    method: 'POST',
    body: {
      habitId,
      date,
      notes,
      clientDate: getLocalDateString(),
    },
  });
};

export const fetchCheckIns = async (params = {}) => {
  const searchParams = new URLSearchParams(params);
  const qs = searchParams.toString();
  return apiFetch(`/checkins${qs ? `?${qs}` : ''}`);
};

export const fetchCheckInsByHabit = async (habitId) => {
  const date = getLocalDateString();
  return apiFetch(`/checkins/${habitId}?date=${encodeURIComponent(date)}`);
};

export const deleteCheckIn = async (checkInId) => {
  const date = getLocalDateString();
  return apiFetch(`/checkins/${checkInId}?date=${encodeURIComponent(date)}`, {
    method: 'DELETE',
  });
};
