const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;
const DAY_MS = 86400000;

/**
 * Validate a calendar date string (YYYY-MM-DD) including real calendar bounds.
 */
export const isValidDateString = (dateStr) => {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
};

export const isValidMonthString = (monthStr) => {
  if (typeof monthStr !== 'string' || !MONTH_REGEX.test(monthStr)) {
    return false;
  }
  const [, m] = monthStr.split('-').map(Number);
  return m >= 1 && m <= 12;
};

export const toUtcTimestamp = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const formatUtcDate = (dateObj) => {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getServerLocalDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getServerUtcDateString = () => formatUtcDate(new Date());

/**
 * Resolve the effective "today" calendar date string.
 * Accepts an optional clientDate (YYYY-MM-DD) if it is within +/- 1 day of UTC today,
 * avoiding timezone mismatch around midnight without permitting arbitrary future dates.
 */
export const resolveTodayDate = (clientDate) => {
  if (clientDate && isValidDateString(clientDate)) {
    const utcToday = getServerUtcDateString();
    const delta = Math.abs(diffDays(utcToday, clientDate));
    if (delta <= 1) {
      return clientDate;
    }
  }
  return getServerLocalDateString();
};

export const addDays = (dateStr, deltaDays) => {
  const ts = toUtcTimestamp(dateStr) + deltaDays * DAY_MS;
  return formatUtcDate(new Date(ts));
};

export const diffDays = (fromDateStr, toDateStr) => {
  return Math.round((toUtcTimestamp(toDateStr) - toUtcTimestamp(fromDateStr)) / DAY_MS);
};

export const getShortDayLabel = (dateStr) => {
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dt = new Date(toUtcTimestamp(dateStr));
  return labels[dt.getUTCDay()];
};

/**
 * Return the Monday (YYYY-MM-DD) of the ISO week containing dateStr.
 */
export const getWeekStartMonday = (dateStr) => {
  const dt = new Date(toUtcTimestamp(dateStr));
  const day = dt.getUTCDay(); // 0=Sun..6=Sat
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  return addDays(dateStr, offsetToMonday);
};

/**
 * Return 7 consecutive YYYY-MM-DD strings ending on endDateStr.
 */
export const getTrailingWeekDates = (endDateStr) => {
  const start = addDays(endDateStr, -6);
  const dates = [];
  for (let i = 0; i < 7; i += 1) {
    dates.push(addDays(start, i));
  }
  return dates;
};

/**
 * Return startDate, endDate, and every calendar date in a YYYY-MM month.
 */
export const getMonthDetails = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const startDate = `${monthStr}-01`;
  const endDate = `${monthStr}-${String(daysInMonth).padStart(2, '0')}`;
  const dates = [];
  for (let d = 1; d <= daysInMonth; d += 1) {
    dates.push(`${monthStr}-${String(d).padStart(2, '0')}`);
  }
  return { month: monthStr, startDate, endDate, daysInMonth, dates };
};
