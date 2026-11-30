import mongoose from 'mongoose';
import { isValidDateString } from '../utils/dateUtils.js';

export const validateObjectIdParam = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${paramName} format.`,
    });
  }
  next();
};

export const validateRegisterInput = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters.');
  }
  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.push('Please enter a valid email address.');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }
  next();
};

export const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }
  next();
};

export const validateHabitInput = (isUpdate = false) => (req, res, next) => {
  const { name, description, frequency, target, startDate } = req.body;
  const errors = [];

  if (!isUpdate || name !== undefined) {
    if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      errors.push('Habit name must be between 2 and 100 characters.');
    }
  }

  if (description !== undefined && (typeof description !== 'string' || description.trim().length > 500)) {
    errors.push('Description cannot exceed 500 characters.');
  }

  if (!isUpdate || frequency !== undefined) {
    if (!['daily', 'weekly'].includes(frequency)) {
      errors.push('Frequency must be either "daily" or "weekly".');
    }
  }

  if (!isUpdate || target !== undefined) {
    const numTarget = Number(target);
    if (!Number.isInteger(numTarget) || numTarget < 1 || numTarget > 1000) {
      errors.push('Target must be a whole number between 1 and 1000.');
    }
  }

  if ((!isUpdate && startDate !== undefined) || (isUpdate && startDate !== undefined)) {
    if (!isValidDateString(startDate)) {
      errors.push('Start date must be a valid date in YYYY-MM-DD format.');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }
  next();
};

export const validateCheckInInput = (req, res, next) => {
  const { habitId, date } = req.body;
  if (!habitId || !mongoose.Types.ObjectId.isValid(habitId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid habitId is required.',
    });
  }
  if (date !== undefined && !isValidDateString(date)) {
    return res.status(400).json({
      success: false,
      message: 'Date must be a valid YYYY-MM-DD calendar date.',
    });
  }
  next();
};
