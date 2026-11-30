import User from '../models/User.js';
import Habit from '../models/Habit.js';
import CheckIn from '../models/CheckIn.js';
import {
  getShortDayLabel,
  getTrailingWeekDates,
  resolveTodayDate,
} from '../utils/dateUtils.js';

export const getAdminStats = async (req, res, next) => {
  try {
    const todayStr = resolveTodayDate(req.query.date);
    const weekDates = getTrailingWeekDates(todayStr);
    const weekStart = weekDates[0];

    const [
      totalUsers,
      roleAgg,
      totalHabits,
      frequencyAgg,
      totalCheckIns,
      todayCheckIns,
      weeklyTrendAgg,
      activeUsersAgg,
    ] = await Promise.all([
      User.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Habit.countDocuments(),
      Habit.aggregate([{ $group: { _id: '$frequency', count: { $sum: 1 } } }]),
      CheckIn.countDocuments({ completed: true }),
      CheckIn.countDocuments({ completed: true, date: todayStr }),
      CheckIn.aggregate([
        {
          $match: {
            completed: true,
            date: { $gte: weekStart, $lte: todayStr },
          },
        },
        {
          $group: {
            _id: '$date',
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      CheckIn.aggregate([
        {
          $match: {
            completed: true,
            date: { $gte: weekStart, $lte: todayStr },
          },
        },
        {
          $group: {
            _id: '$userId',
          },
        },
        { $count: 'activeUsers' },
      ]),
    ]);

    const roleCounts = Object.fromEntries(roleAgg.map((r) => [r._id, r.count]));
    const frequencyCounts = Object.fromEntries(
      frequencyAgg.map((f) => [f._id, f.count])
    );
    const trendMap = new Map(weeklyTrendAgg.map((t) => [t._id, t.count]));

    const weeklyCheckInTrend = weekDates.map((dateStr) => ({
      date: dateStr,
      label: getShortDayLabel(dateStr),
      count: trendMap.get(dateStr) || 0,
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        adminUsers: roleCounts.admin || 0,
        regularUsers: roleCounts.user || 0,
        totalHabits,
        dailyHabits: frequencyCounts.daily || 0,
        weeklyHabits: frequencyCounts.weekly || 0,
        totalCheckIns,
        todayCheckIns,
        activeUsersLast7Days: activeUsersAgg[0]?.activeUsers || 0,
        weeklyCheckInTrend,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const matchStage = {};

    if (role && ['user', 'admin'].includes(role)) {
      matchStage.role = role;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      matchStage.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    const users = await User.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: 'habits',
          localField: '_id',
          foreignField: 'userId',
          as: 'habits',
        },
      },
      {
        $lookup: {
          from: 'checkins',
          localField: '_id',
          foreignField: 'userId',
          as: 'checkIns',
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          email: 1,
          role: 1,
          createdAt: 1,
          habitCount: { $size: '$habits' },
          checkInCount: { $size: '$checkIns' },
          lastCheckInDate: { $max: '$checkIns.date' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminActivity = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 25, 100);

    const [recentCheckIns, recentHabits, recentUsers] = await Promise.all([
      CheckIn.find({ completed: true })
        .populate('userId', 'name email')
        .populate('habitId', 'name frequency')
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      Habit.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      User.find()
        .select('name email role createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const feed = [
      ...recentCheckIns.map((c) => ({
        id: `checkin-${c._id}`,
        type: 'checkin',
        timestamp: c.createdAt,
        date: c.date,
        user: c.userId
          ? { id: c.userId._id, name: c.userId.name, email: c.userId.email }
          : null,
        detail: c.habitId
          ? `Completed "${c.habitId.name}" (${c.date})`
          : `Completed a habit (${c.date})`,
      })),
      ...recentHabits.map((h) => ({
        id: `habit-${h._id}`,
        type: 'habit',
        timestamp: h.createdAt,
        user: h.userId
          ? { id: h.userId._id, name: h.userId.name, email: h.userId.email }
          : null,
        detail: `Created ${h.frequency} habit "${h.name}"`,
      })),
      ...recentUsers.map((u) => ({
        id: `user-${u._id}`,
        type: 'register',
        timestamp: u.createdAt,
        user: { id: u._id, name: u.name, email: u.email },
        detail: `Registered as ${u.role}`,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);

    res.status(200).json({
      success: true,
      activity: feed,
      recentCheckIns,
    });
  } catch (err) {
    next(err);
  }
};
