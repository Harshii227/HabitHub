import Habit from '../models/Habit.js';
import CheckIn from '../models/CheckIn.js';
import { resolveTodayDate } from '../utils/dateUtils.js';
import { calculateHabitStreaks } from '../utils/streakUtils.js';

export const createHabit = async (req, res, next) => {
  try {
    const { name, description, frequency, target, startDate, clientDate } = req.body;
    const todayStr = resolveTodayDate(clientDate);

    const habit = await Habit.create({
      userId: req.user._id,
      name: name.trim(),
      description: description ? description.trim() : '',
      frequency,
      target: Number(target),
      startDate: startDate || todayStr,
    });

    const streaks = calculateHabitStreaks(habit, [], todayStr);

    res.status(201).json({
      success: true,
      message: 'Habit created successfully.',
      habit: {
        ...habit.toObject(),
        ...streaks,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getHabits = async (req, res, next) => {
  try {
    const { frequency, search, date } = req.query;
    const referenceDate = resolveTodayDate(date);

    const query = { userId: req.user._id };
    if (frequency && ['daily', 'weekly'].includes(frequency)) {
      query.frequency = frequency;
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
      ];
    }

    const habits = await Habit.find(query).sort({ createdAt: -1 }).lean();

    if (habits.length === 0) {
      return res.status(200).json({
        success: true,
        referenceDate,
        habits: [],
      });
    }

    const habitIds = habits.map((h) => h._id);
    const checkIns = await CheckIn.find({
      userId: req.user._id,
      habitId: { $in: habitIds },
      completed: true,
    })
      .select('_id habitId date')
      .lean();

    const datesByHabit = new Map();
    const todayCheckInByHabit = new Map();
    for (const c of checkIns) {
      const key = c.habitId.toString();
      if (!datesByHabit.has(key)) {
        datesByHabit.set(key, []);
      }
      datesByHabit.get(key).push(c.date);
      if (c.date === referenceDate) {
        todayCheckInByHabit.set(key, c._id.toString());
      }
    }

    const enrichedHabits = habits.map((habit) => {
      const key = habit._id.toString();
      const dates = datesByHabit.get(key) || [];
      const streaks = calculateHabitStreaks(habit, dates, referenceDate);
      return {
        ...habit,
        ...streaks,
        todayCheckInId: todayCheckInByHabit.get(key) || null,
      };
    });

    res.status(200).json({
      success: true,
      referenceDate,
      habits: enrichedHabits,
    });
  } catch (err) {
    next(err);
  }
};

export const getHabitById = async (req, res, next) => {
  try {
    const referenceDate = resolveTodayDate(req.query.date);
    const habit = await Habit.findOne({
      _id: req.params.id,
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

    const dates = checkIns.map((c) => c.date);
    const streaks = calculateHabitStreaks(habit, dates, referenceDate);

    res.status(200).json({
      success: true,
      referenceDate,
      habit: {
        ...habit,
        ...streaks,
      },
      checkIns,
    });
  } catch (err) {
    next(err);
  }
};

export const updateHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    const { name, description, frequency, target, startDate, clientDate } = req.body;

    if (name !== undefined) habit.name = name.trim();
    if (description !== undefined) habit.description = description.trim();
    if (frequency !== undefined) habit.frequency = frequency;
    if (target !== undefined) habit.target = Number(target);
    if (startDate !== undefined) habit.startDate = startDate;

    await habit.save();

    const referenceDate = resolveTodayDate(clientDate);
    const checkIns = await CheckIn.find({
      userId: req.user._id,
      habitId: habit._id,
      completed: true,
    })
      .select('date')
      .lean();

    const streaks = calculateHabitStreaks(
      habit,
      checkIns.map((c) => c.date),
      referenceDate
    );

    res.status(200).json({
      success: true,
      message: 'Habit updated successfully.',
      habit: {
        ...habit.toObject(),
        ...streaks,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    await CheckIn.deleteMany({
      habitId: habit._id,
      userId: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: 'Habit and its check-in history deleted.',
    });
  } catch (err) {
    next(err);
  }
};
