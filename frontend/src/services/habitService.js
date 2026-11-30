import { apiFetch, getLocalDateString } from './apiClient.js';

export const fetchHabits = async (params = {}) => {
  const searchParams = new URLSearchParams({
    date: getLocalDateString(),
    ...params,
  });
  return apiFetch(`/habits?${searchParams.toString()}`);
};

export const fetchHabitById = async (id) => {
  const date = getLocalDateString();
  return apiFetch(`/habits/${id}?date=${encodeURIComponent(date)}`);
};

export const createHabit = async (payload) => {
  return apiFetch('/habits', {
    method: 'POST',
    body: {
      ...payload,
      clientDate: getLocalDateString(),
    },
  });
};

export const updateHabit = async (id, payload) => {
  return apiFetch(`/habits/${id}`, {
    method: 'PUT',
    body: {
      ...payload,
      clientDate: getLocalDateString(),
    },
  });
};

export const deleteHabit = async (id) => {
  return apiFetch(`/habits/${id}`, {
    method: 'DELETE',
  });
};
