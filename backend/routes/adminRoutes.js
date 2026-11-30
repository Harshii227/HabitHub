import express from 'express';
import {
  getAdminStats,
  getAdminUsers,
  getAdminActivity,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAdminUsers);
router.get('/activity', getAdminActivity);

export default router;
