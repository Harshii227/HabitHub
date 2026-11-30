import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import HabitForm from '../components/HabitForm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { fetchHabitById, updateHabit } from '../services/habitService.js';

export default function EditHabitPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [habit, setHabit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchHabitById(id);
        if (active) setHabit(res.habit);
      } catch (err) {
        if (active) setError(err.message || 'Habit not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      const res = await updateHabit(id, payload);
      toast.success(`Updated "${res.habit.name}".`);
      navigate(`/habits/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Habit</h1>
          <p className="page-subtitle">Modify habit target, frequency, description, or start date.</p>
        </div>
        <Link to={`/habits/${id}`} className="btn btn-secondary">
          ← Back to Details
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading habit details..." />
      ) : error ? (
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <Link to="/habits" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
            Return to My Habits
          </Link>
        </div>
      ) : (
        <div className="card" style={{ maxWidth: 680 }}>
          <HabitForm
            initialValues={habit}
            submitLabel="Save Changes"
            submitting={submitting}
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/habits/${id}`)}
          />
        </div>
      )}
    </Layout>
  );
}
