import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import HabitForm from '../components/HabitForm.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { createHabit } from '../services/habitService.js';

export default function AddHabitPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const res = await createHabit(payload);
      toast.success(`Habit "${res.habit.name}" created!`);
      navigate('/habits');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create New Habit</h1>
          <p className="page-subtitle">
            Define a clear goal, choose daily or weekly cadence, and start your streak.
          </p>
        </div>
        <Link to="/habits" className="btn btn-secondary">
          ← Back to My Habits
        </Link>
      </div>

      <div className="dashboard-split">
        <div className="card">
          <HabitForm
            submitLabel="Create Habit"
            submitting={submitting}
            onSubmit={handleCreate}
            onCancel={() => navigate('/habits')}
          />
        </div>

        <div className="card" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
          <h3 className="card-title" style={{ marginBottom: '0.85rem' }}>
            Tips for Building Lasting Habits
          </h3>
          <ul style={{ paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            <li>
              <strong>Start small:</strong> Pick a target you can realistically complete even on busy days.
            </li>
            <li>
              <strong>Be specific:</strong> &ldquo;Solve 2 DSA problems&rdquo; is easier to check off than &ldquo;Study coding&rdquo;.
            </li>
            <li>
              <strong>Choose the right frequency:</strong> Daily habits build day-by-day streaks; weekly habits track consecutive weeks meeting your target days.
            </li>
            <li>
              <strong>Never miss twice:</strong> Missing one day resets the current streak, while your all-time longest streak remains saved as your benchmark.
            </li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
