import mongoose from 'mongoose';

const checkInSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    habitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: true,
    },
    date: {
      type: String,
      required: [true, 'Check-in date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    completed: {
      type: Boolean,
      required: true,
      default: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes cannot exceed 200 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate check-ins for the same user, habit, and calendar date
checkInSchema.index({ userId: 1, habitId: 1, date: 1 }, { unique: true });
checkInSchema.index({ userId: 1, date: -1 });
checkInSchema.index({ habitId: 1, date: -1 });

const CheckIn = mongoose.model('CheckIn', checkInSchema);
export default CheckIn;
