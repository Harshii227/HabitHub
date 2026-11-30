import express from 'express';
import {
  createHabit,
  getHabits,
  getHabitById,
  updateHabit,
  deleteHabit,
} from '../controllers/habitController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateHabitInput,
  validateObjectIdParam,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', validateHabitInput(false), createHabit);
router.get('/', getHabits);
router.get('/:id', validateObjectIdParam('id'), getHabitById);
router.put('/:id', validateObjectIdParam('id'), validateHabitInput(true), updateHabit);
router.delete('/:id', validateObjectIdParam('id'), deleteHabit);

export default router;
