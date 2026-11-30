import mongoose from 'mongoose';
import Habit from '../models/Habit.js';
import CheckIn from '../models/CheckIn.js';
import {
  getMonthDetails,
  getShortDayLabel,
  getTrailingWeekDates,
  isValidDateString,
  isValidMonthString,
  resolveTodayDate,
} from '../utils/dateUtils.js';

export const getWeeklyReport = async (req, res, next) => {
  try {
    const { endDate: queryEndDate, date: clientDate } = req.query;
    const todayStr = resolveTodayDate(clientDate);
    const endDate =
      queryEndDate && isValidDateString(queryEndDate) ? queryEndDate : todayStr;

    const weekDates = getTrailingWeekDates(endDate);
    const startDate = weekDates[0];
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    // Aggregate check-ins by day and by habit using MongoDB Aggregation Pipeline
    const [habitDocs, checkInAgg] = await Promise.all([
      Habit.aggregate([
        {
          $match: {
            userId: userObjectId,
            startDate: { $lte: endDate },
          },
        },
        {
          $project: {
            name: 1,
            frequency: 1,
            target: 1,
            startDate: 1,
          },
        },
      ]),
      CheckIn.aggregate([
        {
          $match: {
            userId: userObjectId,
            completed: true,
            date: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $facet: {
            byDay: [
              {
                $group: {
                  _id: '$date',
                  completedCount: { $sum: 1 },
                  habitIds: { $addToSet: '$habitId' },
                },
              },
              { $sort: { _id: 1 } },
            ],
            byHabit: [
              {
                $group: {
                  _id: '$habitId',
                  completedCount: { $sum: 1 },
                  dates: { $addToSet: '$date' },
                },
              },
            ],
          },
        },
      ]),
    ]);

    const dayMap = new Map(
      (checkInAgg[0]?.byDay || []).map((item) => [item._id, item.completedCount])
    );
    const habitCompletionMap = new Map(
      (checkInAgg[0]?.byHabit || []).map((item) => [
        item._id.toString(),
        item.completedCount,
      ])
    );

    const totalHabits = habitDocs.length;
    let expectedCheckIns = 0;
    let totalCheckIns = 0;
    let habitsCompletedCount = 0;

    const habitBreakdown = habitDocs.map((habit) => {
      const activeDaysInWeek = weekDates.filter((d) => d >= habit.startDate).length;
      const expected =
        habit.frequency === 'weekly'
          ? Math.min(Math.max(1, Math.min(habit.target || 1, 7)), activeDaysInWeek)
          : activeDaysInWeek;

      const completed = habitCompletionMap.get(habit._id.toString()) || 0;
      expectedCheckIns += expected;
      totalCheckIns += completed;

      const metGoal =
        habit.frequency === 'weekly'
          ? completed >= expected && expected > 0
          : completed > 0;

      if (completed > 0) {
        habitsCompletedCount += 1;
      }

      const completionRate =
        expected > 0 ? Math.min(100, Math.round((completed / expected) * 100)) : 0;

      return {
        habitId: habit._id,
        name: habit.name,
        frequency: habit.frequency,
        target: habit.target,
        expected,
        completed,
        missed: Math.max(0, expected - completed),
        metGoal,
        completionRate,
      };
    });

    const dailySummary = weekDates.map((dateStr) => {
      const activeHabitsOnDay = habitDocs.filter((h) => h.startDate <= dateStr).length;
      const completed = dayMap.get(dateStr) || 0;
      const percentage =
        activeHabitsOnDay > 0
          ? Math.min(100, Math.round((completed / activeHabitsOnDay) * 100))
          : 0;

      return {
        date: dateStr,
        label: getShortDayLabel(dateStr),
        completed,
        expected: activeHabitsOnDay,
        missed: Math.max(0, activeHabitsOnDay - completed),
        percentage,
      };
    });

    const missedHabits = Math.max(0, totalHabits - habitsCompletedCount);
    const missedCheckIns = Math.max(0, expectedCheckIns - totalCheckIns);
    const weeklyCompletionPercentage =
      expectedCheckIns > 0
        ? Math.min(100, Math.round((totalCheckIns / expectedCheckIns) * 100))
        : 0;

    res.status(200).json({
      success: true,
      report: {
        startDate,
        endDate,
        totalHabits,
        completedHabits: habitsCompletedCount,
        missedHabits,
        totalCheckIns,
        expectedCheckIns,
        missedCheckIns,
        weeklyCompletionPercentage,
        dailySummary,
        habitBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const todayStr = resolveTodayDate(req.query.date);
    const defaultMonth = todayStr.slice(0, 7);
    const monthStr =
      req.query.month && isValidMonthString(req.query.month)
        ? req.query.month
        : defaultMonth;

    const { startDate, endDate, daysInMonth, dates } = getMonthDetails(monthStr);
    const effectiveEndDate = endDate > todayStr ? todayStr : endDate;
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    const [habitDocs, aggResult] = await Promise.all([
      Habit.aggregate([
        {
          $match: {
            userId: userObjectId,
            startDate: { $lte: endDate },
          },
        },
        {
          $project: {
            name: 1,
            frequency: 1,
            target: 1,
            startDate: 1,
          },
        },
      ]),
      CheckIn.aggregate([
        {
          $match: {
            userId: userObjectId,
            completed: true,
            date: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $facet: {
            byDay: [
              {
                $group: {
                  _id: '$date',
                  count: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
            byHabit: [
              {
                $group: {
                  _id: '$habitId',
                  checkIns: { $sum: 1 },
                },
              },
              { $sort: { checkIns: -1 } },
              {
                $lookup: {
                  from: 'habits',
                  localField: '_id',
                  foreignField: '_id',
                  as: 'habit',
                },
              },
              { $unwind: '$habit' },
              {
                $project: {
                  habitId: '$_id',
                  name: '$habit.name',
                  frequency: '$habit.frequency',
                  target: '$habit.target',
                  startDate: '$habit.startDate',
                  checkIns: 1,
                },
              },
            ],
            totals: [
              {
                $group: {
                  _id: null,
                  totalCheckIns: { $sum: 1 },
                  distinctHabits: { $addToSet: '$habitId' },
                },
              },
            ],
          },
        },
      ]),
    ]);

    const facet = aggResult[0] || {};
    const dayMap = new Map((facet.byDay || []).map((d) => [d._id, d.count]));
    const totals = facet.totals?.[0] || { totalCheckIns: 0, distinctHabits: [] };

    const checkInsByHabit = new Map(
      (facet.byHabit || []).map((h) => [h.habitId.toString(), h.checkIns])
    );

    const elapsedDates = dates.filter((d) => d <= effectiveEndDate);
    let expectedTotal = 0;

    const habitBreakdown = habitDocs
      .map((habit) => {
        const activeDays = elapsedDates.filter((d) => d >= habit.startDate).length;
        const expected =
          habit.frequency === 'weekly'
            ? Math.round((activeDays / 7) * Math.min(habit.target || 1, 7))
            : activeDays;

        const safeExpected = activeDays > 0 ? Math.max(1, expected) : 0;
        const checkIns = checkInsByHabit.get(habit._id.toString()) || 0;
        expectedTotal += safeExpected;

        const completionRate =
          safeExpected > 0
            ? Math.min(100, Math.round((checkIns / safeExpected) * 100))
            : 0;

        return {
          habitId: habit._id,
          name: habit.name,
          frequency: habit.frequency,
          target: habit.target,
          checkIns,
          expected: safeExpected,
          completionRate,
        };
      })
      .sort((a, b) => b.checkIns - a.checkIns || b.completionRate - a.completionRate);

    const bestPerformingHabit =
      habitBreakdown.length > 0 && habitBreakdown[0].checkIns > 0
        ? habitBreakdown[0]
        : null;

    const dailySummary = dates.map((dateStr) => {
      const activeHabits = habitDocs.filter((h) => h.startDate <= dateStr).length;
      const completed = dayMap.get(dateStr) || 0;
      const percentage =
        activeHabits > 0
          ? Math.min(100, Math.round((completed / activeHabits) * 100))
          : 0;

      return {
        date: dateStr,
        day: Number(dateStr.slice(8, 10)),
        completed,
        expected: activeHabits,
        percentage,
        isFuture: dateStr > todayStr,
      };
    });

    const monthlyCompletionPercentage =
      expectedTotal > 0
        ? Math.min(100, Math.round((totals.totalCheckIns / expectedTotal) * 100))
        : 0;

    res.status(200).json({
      success: true,
      report: {
        month: monthStr,
        startDate,
        endDate,
        daysInMonth,
        totalHabits: habitDocs.length,
        totalCheckIns: totals.totalCheckIns,
        completedHabits: totals.distinctHabits.length,
        expectedCheckIns: expectedTotal,
        monthlyCompletionPercentage,
        bestPerformingHabit,
        dailySummary,
        habitBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};
