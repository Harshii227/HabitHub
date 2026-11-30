import { apiFetch, getLocalDateString, getLocalMonthString } from './apiClient.js';

export const fetchWeeklyReport = async (endDate = getLocalDateString()) => {
  const params = new URLSearchParams({
    endDate,
    date: getLocalDateString(),
  });
  return apiFetch(`/reports/weekly?${params.toString()}`);
};

export const fetchMonthlyReport = async (month = getLocalMonthString()) => {
  const params = new URLSearchParams({
    month,
    date: getLocalDateString(),
  });
  return apiFetch(`/reports/monthly?${params.toString()}`);
};
