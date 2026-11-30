import User from '../models/User.js';
import Habit from '../models/Habit.js';
import CheckIn from '../models/CheckIn.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
  parseCookies,
  getRefreshCookieOptions,
} from '../utils/tokenUtils.js';

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const issueSessionTokens = async (user, res, oldTokenHash = null, rememberMe = true) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  const newTokenHash = hashToken(refreshToken);

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  let tokens = (user.refreshTokens || []).filter(
    (entry) => entry.expiresAt > now && entry.tokenHash !== oldTokenHash
  );

  // Cap active refresh tokens per user to prevent unbounded growth
  if (tokens.length >= 5) {
    tokens = tokens.slice(tokens.length - 4);
  }
  tokens.push({ tokenHash: newTokenHash, expiresAt });

  user.refreshTokens = tokens;
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions(rememberMe));

  return { accessToken, refreshToken };
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
    });

    const { accessToken, refreshToken } = await issueSessionTokens(user, res);

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password, rememberMe = true } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password +refreshTokens');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const { accessToken, refreshToken } = await issueSessionTokens(
      user,
      res,
      null,
      Boolean(rememberMe)
    );

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const incomingToken = cookies.refreshToken || req.body?.refreshToken;

    if (!incomingToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing. Please log in again.',
      });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(incomingToken);
    } catch {
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token.',
      });
    }

    const user = await User.findById(decoded.sub).select('+refreshTokens');
    if (!user) {
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({
        success: false,
        message: 'User not found.',
      });
    }

    const incomingHash = hashToken(incomingToken);
    const now = new Date();
    const validStoredToken = (user.refreshTokens || []).find(
      (entry) => entry.tokenHash === incomingHash && entry.expiresAt > now
    );

    if (!validStoredToken) {
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({
        success: false,
        message: 'Refresh token has been revoked or expired.',
      });
    }

    const { accessToken, refreshToken } = await issueSessionTokens(user, res, incomingHash);

    res.status(200).json({
      success: true,
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const incomingToken = cookies.refreshToken || req.body?.refreshToken;

    if (incomingToken) {
      try {
        const decoded = verifyRefreshToken(incomingToken);
        const tokenHash = hashToken(incomingToken);
        await User.findByIdAndUpdate(decoded.sub, {
          $pull: { refreshTokens: { tokenHash } },
        });
      } catch {
        // Token already expired or invalid; still clear cookie below
      }
    }

    res.clearCookie('refreshToken', { path: '/api/auth' });
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const [habitCount, checkInCount] = await Promise.all([
      Habit.countDocuments({ userId: req.user._id }),
      CheckIn.countDocuments({ userId: req.user._id, completed: true }),
    ]);

    res.status(200).json({
      success: true,
      user: sanitizeUser(req.user),
      stats: {
        habitCount,
        checkInCount,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
        return res.status(400).json({
          success: false,
          message: 'Name must be between 2 and 60 characters.',
        });
      }
      user.name = name.trim();
    }

    if (newPassword !== undefined && newPassword !== '') {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password.',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};
