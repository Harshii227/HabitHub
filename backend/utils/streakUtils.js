import { addDays, diffDays, getWeekStartMonday } from './dateUtils.js';

/**
 * Calculate current streak, longest streak, and completion stats for a habit.
 * - Daily habits: consecutive calendar days with a completed check-in.
 *   If today is not yet checked in, yesterday's active streak remains alive until today ends.
 * - Weekly habits: consecutive ISO weeks (Mon-Sun) where check-ins >= weekly target (capped at 7).
 */
export const calculateHabitStreaks = (habit, checkInDates, referenceDateStr) => {
  const validDates = Array.from(
    new Set(checkInDates.filter((d) => typeof d === 'string' && d <= referenceDateStr))
  ).sort();

  const dateSet = new Set(validDates);
  const completedToday = dateSet.has(referenceDateStr);
  const totalCompletions = validDates.length;

  if (habit.frequency === 'weekly') {
    const weeklyGoal = Math.max(1, Math.min(Number(habit.target) || 1, 7));
    const weekCounts = new Map();

    for (const d of validDates) {
      const weekStart = getWeekStartMonday(d);
      weekCounts.set(weekStart, (weekCounts.get(weekStart) || 0) + 1);
    }

    const completedWeeks = Array.from(weekCounts.entries())
      .filter(([, count]) => count >= weeklyGoal)
      .map(([weekStart]) => weekStart)
      .sort();

    const completedWeekSet = new Set(completedWeeks);
    const currentWeekStart = getWeekStartMonday(referenceDateStr);
    const prevWeekStart = addDays(currentWeekStart, -7);

    let currentStreak = 0;
    let cursor = null;

    if (completedWeekSet.has(currentWeekStart)) {
      cursor = currentWeekStart;
    } else if (completedWeekSet.has(prevWeekStart)) {
      cursor = prevWeekStart;
    }

    while (cursor && completedWeekSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -7);
    }

    let longestStreak = 0;
    let run = 0;
    for (let i = 0; i < completedWeeks.length; i += 1) {
      if (i === 0 || diffDays(completedWeeks[i - 1], completedWeeks[i]) === 7) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > longestStreak) {
        longestStreak = run;
      }
    }

    const currentWeekProgress = weekCounts.get(currentWeekStart) || 0;

    return {
      currentStreak,
      longestStreak,
      totalCompletions,
      completedToday,
      streakUnit: 'weeks',
      currentWeekProgress,
      weeklyGoal,
    };
  }

  // Daily habit streak calculation
  let currentStreak = 0;
  let cursor = null;
  const yesterdayStr = addDays(referenceDateStr, -1);

  if (dateSet.has(referenceDateStr)) {
    cursor = referenceDateStr;
  } else if (dateSet.has(yesterdayStr)) {
    cursor = yesterdayStr;
  }

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  let longestStreak = 0;
  let run = 0;
  for (let i = 0; i < validDates.length; i += 1) {
    if (i === 0 || diffDays(validDates[i - 1], validDates[i]) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) {
      longestStreak = run;
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalCompletions,
    completedToday,
    streakUnit: 'days',
  };
};
