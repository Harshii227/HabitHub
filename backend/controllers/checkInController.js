import Habit from '../models/Habit.js';
import CheckIn from '../models/CheckIn.js';
import { resolveTodayDate } from '../utils/dateUtils.js';
import { calculateHabitStreaks } from '../utils/streakUtils.js';

export const createCheckIn = async (req, res, next) => {
  try {
    const { habitId, date, notes, clientDate } = req.body;
    const todayStr = resolveTodayDate(clientDate || date);
    const checkInDate = date || todayStr;

    if (checkInDate > todayStr) {
      return res.status(400).json({
        success: false,
        message: 'Cannot check in for a future date.',
      });
    }

    const habit = await Habit.findOne({
      _id: habitId,
      userId: req.user._id,
    }).lean();

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    if (checkInDate < habit.startDate) {
      return res.status(400).json({
        success: false,
        message: `Check-in date cannot be earlier than habit start date (${habit.startDate}).`,
      });
    }

    const existing = await CheckIn.findOne({
      userId: req.user._id,
      habitId: habit._id,
      date: checkInDate,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already checked in for this habit on this date.',
      });
    }

    const checkIn = await CheckIn.create({
      userId: req.user._id,
      habitId: habit._id,
      date: checkInDate,
      completed: true,
      notes: notes ? String(notes).trim() : '',
    });

    const allDates = await CheckIn.find({
      userId: req.user._id,
      habitId: habit._id,
      completed: true,
    })
      .select('date')
      .lean();

    const streaks = calculateHabitStreaks(
      habit,
      allDates.map((d) => d.date),
      todayStr
    );

    res.status(201).json({
      success: true,
      message: 'Check-in recorded! Streak updated.',
      checkIn,
      streaks,
    });
  } catch (err) {
    next(err);
  }
};

export const getCheckIns = async (req, res, next) => {
  try {
    const { date, startDate, endDate, habitId, limit } = req.query;
    const query = { userId: req.user._id };

    if (habitId) {
      query.habitId = habitId;
    }

    if (date) {
      query.date = date;
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }

    let dbQuery = CheckIn.find(query)
      .populate('habitId', 'name frequency target')
      .sort({ date: -1, createdAt: -1 });

    if (limit && Number(limit) > 0) {
      dbQuery = dbQuery.limit(Math.min(Number(limit), 500));
    }

    const checkIns = await dbQuery.lean();

    res.status(200).json({
      success: true,
      count: checkIns.length,
      checkIns,
    });
  } catch (err) {
    next(err);
  }
};

export const getCheckInsByHabit = async (req, res, next) => {
  try {
    const { habitId } = req.params;
    const referenceDate = resolveTodayDate(req.query.date);

    const habit = await Habit.findOne({
      _id: habitId,
      userId: req.user._id,
    }).lean();

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    const checkIns = await CheckIn.find({
      userId: req.user._id,
      habitId: habit._id,
      completed: true,
    })
      .sort({ date: -1 })
      .lean();

    const streaks = calculateHabitStreaks(
      habit,
      checkIns.map((c) => c.date),
      referenceDate
    );

    res.status(200).json({
      success: true,
      habit,
      streaks,
      count: checkIns.length,
      checkIns,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCheckIn = async (req, res, next) => {
  try {
    const checkIn = await CheckIn.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!checkIn) {
      return res.status(404).json({
        success: false,
        message: 'Check-in record not found.',
      });
    }

    const referenceDate = resolveTodayDate(req.query.date);
    const habit = await Habit.findById(checkIn.habitId).lean();
    let streaks = null;

    if (habit) {
      const remaining = await CheckIn.find({
        userId: req.user._id,
        habitId: habit._id,
        completed: true,
      })
        .select('date')
        .lean();

      streaks = calculateHabitStreaks(
        habit,
        remaining.map((r) => r.date),
        referenceDate
      );
    }

    res.status(200).json({
      success: true,
      message: 'Check-in removed.',
      streaks,
    });
  } catch (err) {
    next(err);
  }
};
