import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import CalendarTracker from '../components/CalendarTracker.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { deleteHabit, fetchHabitById } from '../services/habitService.js';
import { createCheckIn, deleteCheckIn } from '../services/checkInService.js';
import { getLocalDateString } from '../services/apiClient.js';

export default function HabitDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [habit, setHabit] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchHabitById(id);
      setHabit(res.habit);
      setCheckIns(res.checkIns || []);
    } catch (err) {
      setError(err.message || 'Unable to load habit.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleCheckInToday = async (e) => {
    e.preventDefault();
    setCheckingIn(true);
    try {
      await createCheckIn(id, getLocalDateString(), notes);
      setNotes('');
      toast.success('Check-in recorded! Streak updated.');
      await loadDetails();
    } catch (err) {
      toast.error(err.message || 'Check-in failed.');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleDeleteCheckIn = async (checkInId) => {
    try {
      await deleteCheckIn(checkInId);
      toast.info('Check-in removed and streak recalculated.');
      await loadDetails();
    } catch (err) {
      toast.error(err.message || 'Could not remove check-in.');
    }
  };

  const handleDeleteHabit = async () => {
    setDeleting(true);
    try {
      await deleteHabit(id);
      toast.success('Habit deleted.');
      navigate('/habits');
    } catch (err) {
      toast.error(err.message || 'Failed to delete habit.');
      setDeleting(false);
    }
  };

  const completedDates = checkIns.map((c) => c.date);

  return (
    <Layout>
      {loading ? (
        <LoadingSpinner label="Loading habit details..." />
      ) : error ? (
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <Link to="/habits" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
            ← Back to My Habits
          </Link>
        </div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                <span className={`badge ${habit.frequency === 'daily' ? 'badge-indigo' : 'badge-amber'}`}>
                  {habit.frequency}
                </span>
                <span className="badge badge-slate">
                  Target: {habit.target}
                  {habit.frequency === 'weekly' ? ' days/week' : ''}
                </span>
                <span className="badge badge-slate">Started: {habit.startDate}</span>
              </div>
              <h1 className="page-title">{habit.name}</h1>
              <p className="page-subtitle">
                {habit.description || 'No description provided for this habit.'}
              </p>
            </div>
            <div className="page-actions">
              <Link to="/habits" className="btn btn-secondary">
                ← All Habits
              </Link>
              <Link to={`/habits/${id}/edit`} className="btn btn-secondary">
                Edit Habit
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setShowDeleteModal(true)}
              >
                Delete
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <StatCard
              label="Current Streak"
              value={`${habit.currentStreak || 0} ${habit.streakUnit || 'days'}`}
              hint={habit.completedToday ? 'Checked in today' : 'Check in today to extend'}
              icon="🔥"
              tone="amber"
            />
            <StatCard
              label="Longest Streak"
              value={`${habit.longestStreak || 0} ${habit.streakUnit || 'days'}`}
              hint="Personal all-time record"
              icon="🏆"
              tone="indigo"
            />
            <StatCard
              label="Total Check-Ins"
              value={habit.totalCompletions || 0}
              hint={`Since ${habit.startDate}`}
              icon="✅"
              tone="emerald"
            />
            <StatCard
              label="Today's Status"
              value={habit.completedToday ? 'Completed' : 'Pending'}
              hint={getLocalDateString()}
              icon={habit.completedToday ? '🌟' : '⏳'}
              tone={habit.completedToday ? 'emerald' : 'sky'}
            />
          </div>

          <div className="dashboard-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card">
                <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                  Daily Check-In
                </h2>
                {habit.completedToday ? (
                  <div className="alert alert-success">
                    You have already completed <strong>{habit.name}</strong> for today (
                    {getLocalDateString()}). Duplicate check-ins on the same date are blocked.
                  </div>
                ) : (
                  <form className="form-stack" onSubmit={handleCheckInToday}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="checkin-notes">
                        Optional Check-In Note
                      </label>
                      <input
                        id="checkin-notes"
                        type="text"
                        className="form-input"
                        placeholder="e.g., Solved 3 array problems in 45 mins"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <button type="submit" className="btn btn-emerald" disabled={checkingIn}>
                        {checkingIn ? 'Checking In...' : '✓ Mark Completed Today'}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Check-In History</h2>
                  <span className="badge badge-slate">{checkIns.length} entries</span>
                </div>

                {checkIns.length === 0 ? (
                  <EmptyState
                    icon="📝"
                    title="No check-ins recorded yet"
                    description="Complete your first check-in above to start building your history and streak."
                  />
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Status</th>
                          <th>Notes</th>
                          <th style={{ textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {checkIns.map((entry) => (
                          <tr key={entry._id}>
                            <td style={{ fontWeight: 600 }}>{entry.date}</td>
                            <td>
                              <span className="badge badge-emerald">Completed</span>
                            </td>
                            <td style={{ color: 'var(--text-secondary)' }}>
                              {entry.notes || '—'}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                style={{ color: 'var(--rose)' }}
                                onClick={() => handleDeleteCheckIn(entry._id)}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <CalendarTracker
              title="Habit Calendar"
              completedDates={completedDates}
            />
          </div>

          <ConfirmModal
            isOpen={showDeleteModal}
            title="Delete Habit?"
            message={`Are you sure you want to delete "${habit.name}" and all ${checkIns.length} check-in entries?`}
            confirmLabel="Delete Habit"
            loading={deleting}
            onConfirm={handleDeleteHabit}
            onCancel={() => setShowDeleteModal(false)}
          />
        </>
      )}
    </Layout>
  );
}
