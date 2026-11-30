import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import HabitCard from '../components/HabitCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { deleteHabit, fetchHabits } from '../services/habitService.js';
import { createCheckIn, deleteCheckIn } from '../services/checkInService.js';
import { getLocalDateString } from '../services/apiClient.js';

export default function HabitsPage() {
  const toast = useToast();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [frequencyFilter, setFrequencyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [checkingId, setCheckingId] = useState(null);
  const [habitToDelete, setHabitToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadHabits = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchHabits();
      setHabits(res.habits || []);
    } catch (err) {
      setError(err.message || 'Failed to load habits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  const handleCheckIn = async (habit) => {
    setCheckingId(habit._id);
    try {
      await createCheckIn(habit._id, getLocalDateString());
      toast.success(`Checked in for "${habit.name}"!`);
      await loadHabits();
    } catch (err) {
      toast.error(err.message || 'Failed to check in.');
    } finally {
      setCheckingId(null);
    }
  };

  const handleUndoCheckIn = async (habit) => {
    if (!habit.todayCheckInId) return;
    setCheckingId(habit._id);
    try {
      await deleteCheckIn(habit.todayCheckInId);
      toast.info(`Removed today's check-in for "${habit.name}".`);
      await loadHabits();
    } catch (err) {
      toast.error(err.message || 'Failed to undo check-in.');
    } finally {
      setCheckingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!habitToDelete) return;
    setDeleting(true);
    try {
      await deleteHabit(habitToDelete._id);
      toast.success(`Deleted "${habitToDelete.name}".`);
      setHabitToDelete(null);
      await loadHabits();
    } catch (err) {
      toast.error(err.message || 'Failed to delete habit.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      if (frequencyFilter !== 'all' && h.frequency !== frequencyFilter) return false;
      if (statusFilter === 'completed' && !h.completedToday) return false;
      if (statusFilter === 'pending' && h.completedToday) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchName = h.name.toLowerCase().includes(q);
        const matchDesc = (h.description || '').toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [habits, frequencyFilter, statusFilter, search]);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Habits</h1>
          <p className="page-subtitle">
            Manage your routines, check in daily, and monitor every streak.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/habits/new" className="btn btn-primary">
            + Add Habit
          </Link>
        </div>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          className="form-input"
          placeholder="Search habits by name or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />

        <select
          className="form-select"
          value={frequencyFilter}
          onChange={(e) => setFrequencyFilter(e.target.value)}
          style={{ maxWidth: 160 }}
          aria-label="Filter by frequency"
        >
          <option value="all">All Frequencies</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>

        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ maxWidth: 175 }}
          aria-label="Filter by completion status"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Today</option>
          <option value="completed">Completed Today</option>
        </select>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your habits..." />
      ) : habits.length === 0 ? (
        <EmptyState
          icon="✨"
          title="You haven't created any habits yet"
          description="Add a daily or weekly habit to start building momentum."
          action={
            <Link to="/habits/new" className="btn btn-primary">
              + Create Habit
            </Link>
          }
        />
      ) : filteredHabits.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No matching habits"
          description="Try adjusting your search query or filters."
          action={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch('');
                setFrequencyFilter('all');
                setStatusFilter('all');
              }}
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="habit-grid">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit._id}
              habit={habit}
              checkingId={checkingId}
              onCheckIn={handleCheckIn}
              onUndoCheckIn={handleUndoCheckIn}
              onDeleteRequest={setHabitToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(habitToDelete)}
        title="Delete Habit?"
        message={`Are you sure you want to delete "${habitToDelete?.name}"? All associated check-in history and streak records will be permanently removed.`}
        confirmLabel="Delete Habit"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setHabitToDelete(null)}
      />
    </Layout>
  );
}
