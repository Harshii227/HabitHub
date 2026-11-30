import { useState } from 'react';
import { getLocalDateString } from '../services/apiClient.js';

export default function HabitForm({
  initialValues = {},
  submitLabel = 'Save Habit',
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    name: initialValues.name || '',
    description: initialValues.description || '',
    frequency: initialValues.frequency || 'daily',
    target: initialValues.target || 1,
    startDate: initialValues.startDate || getLocalDateString(),
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'target' ? value : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Habit name must be at least 2 characters.');
      return;
    }
    const numericTarget = Number(form.target);
    if (!Number.isInteger(numericTarget) || numericTarget < 1 || numericTarget > 1000) {
      setError('Target must be a whole number between 1 and 1000.');
      return;
    }
    if (form.frequency === 'weekly' && numericTarget > 7) {
      setError('For weekly habits, target days per week should be between 1 and 7.');
      return;
    }

    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description.trim(),
        frequency: form.frequency,
        target: numericTarget,
        startDate: form.startDate,
      });
    } catch (err) {
      setError(err.message || 'Unable to save habit.');
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label className="form-label" htmlFor="habit-name">
          Habit Name *
        </label>
        <input
          id="habit-name"
          name="name"
          type="text"
          className="form-input"
          placeholder="e.g., Morning DSA Practice, Read 20 Pages, 30-Min Workout"
          value={form.name}
          onChange={handleChange}
          required
          maxLength={100}
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="habit-description">
          Description
        </label>
        <textarea
          id="habit-description"
          name="description"
          className="form-textarea"
          placeholder="Why does this habit matter? Add cues or specific details..."
          value={form.description}
          onChange={handleChange}
          maxLength={500}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="habit-frequency">
            Frequency *
          </label>
          <select
            id="habit-frequency"
            name="frequency"
            className="form-select"
            value={form.frequency}
            onChange={handleChange}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <span className="form-hint">
            {form.frequency === 'daily'
              ? 'Streak increments for consecutive completed days.'
              : 'Streak increments for consecutive weeks meeting your weekly day target.'}
          </span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="habit-target">
            {form.frequency === 'weekly' ? 'Target (days per week) *' : 'Daily Target *'}
          </label>
          <input
            id="habit-target"
            name="target"
            type="number"
            min={1}
            max={form.frequency === 'weekly' ? 7 : 1000}
            className="form-input"
            value={form.target}
            onChange={handleChange}
            required
          />
          <span className="form-hint">
            {form.frequency === 'weekly'
              ? 'Number of days per week (1–7) to hit your weekly goal.'
              : 'Numeric goal per day (e.g., 1 session, 30 minutes, 8 glasses).'}
          </span>
        </div>
      </div>

      <div className="form-group" style={{ maxWidth: 260 }}>
        <label className="form-label" htmlFor="habit-startDate">
          Start Date *
        </label>
        <input
          id="habit-startDate"
          name="startDate"
          type="date"
          className="form-input"
          value={form.startDate}
          onChange={handleChange}
          required
        />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.4rem' }}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
