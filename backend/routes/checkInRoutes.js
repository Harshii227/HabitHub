import express from 'express';
import {
  createCheckIn,
  getCheckIns,
  getCheckInsByHabit,
  deleteCheckIn,
} from '../controllers/checkInController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateCheckInInput,
  validateObjectIdParam,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', validateCheckInInput, createCheckIn);
router.get('/', getCheckIns);
router.get('/:habitId', validateObjectIdParam('habitId'), getCheckInsByHabit);
router.delete('/:id', validateObjectIdParam('id'), deleteCheckIn);

export default router;
