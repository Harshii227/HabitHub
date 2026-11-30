import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Habit name is required'],
      trim: true,
      minlength: [2, 'Habit name must be at least 2 characters'],
      maxlength: [100, 'Habit name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    frequency: {
      type: String,
      enum: {
        values: ['daily', 'weekly'],
        message: 'Frequency must be either daily or weekly',
      },
      required: [true, 'Frequency is required'],
      default: 'daily',
    },
    target: {
      type: Number,
      required: [true, 'Target is required'],
      min: [1, 'Target must be at least 1'],
      max: [1000, 'Target cannot exceed 1000'],
      default: 1,
    },
    startDate: {
      type: String,
      required: [true, 'Start date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'],
    },
  },
  {
    timestamps: true,
  }
);

habitSchema.index({ userId: 1, createdAt: -1 });

const Habit = mongoose.model('Habit', habitSchema);
export default Habit;
