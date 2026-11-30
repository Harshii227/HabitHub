import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import StreakBadge from '../components/StreakBadge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../context/ToastContext.jsx';
import { fetchHabits } from '../services/habitService.js';
import { createCheckIn, deleteCheckIn } from '../services/checkInService.js';
import { fetchWeeklyReport } from '../services/reportService.js';
import { getLocalDateString } from '../services/apiClient.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [habits, setHabits] = useState([]);
  const [weeklyReport, setWeeklyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkingId, setCheckingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [habitsRes, weeklyRes] = await Promise.all([
        fetchHabits(),
        fetchWeeklyReport(),
      ]);
      setHabits(habitsRes.habits || []);
      setWeeklyReport(weeklyRes.report || null);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleCheckIn = async (habit) => {
    setCheckingId(habit._id);
    try {
      if (habit.completedToday && habit.todayCheckInId) {
        await deleteCheckIn(habit.todayCheckInId);
        toast.info(`Undid today's check-in for "${habit.name}".`);
      } else {
        await createCheckIn(habit._id, getLocalDateString());
        toast.success(`Checked in for "${habit.name}"! Streak updated.`);
      }
      await loadDashboard();
    } catch (err) {
      toast.error(err.message || 'Could not update check-in.');
    } finally {
      setCheckingId(null);
    }
  };

  const totalHabits = habits.length;
  const completedToday = habits.filter((h) => h.completedToday).length;
  const pendingToday = totalHabits - completedToday;
  const todayPercent = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
  const bestCurrentStreak = habits.reduce(
    (max, h) => Math.max(max, h.currentStreak || 0),
    0
  );
  const longestEverStreak = habits.reduce(
    (max, h) => Math.max(max, h.longestStreak || 0),
    0
  );

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="page-subtitle">
            {todayFormatted} — Stay consistent and keep your streaks alive.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/reports" className="btn btn-secondary">
            View Reports
          </Link>
          <Link to="/habits/new" className="btn btn-primary">
            + Add New Habit
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your habit dashboard..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Habits"
              value={totalHabits}
              hint={`${habits.filter((h) => h.frequency === 'daily').length} daily · ${
                habits.filter((h) => h.frequency === 'weekly').length
              } weekly`}
              icon="🎯"
              tone="indigo"
            />
            <StatCard
              label="Completed Today"
              value={`${completedToday} / ${totalHabits}`}
              hint={pendingToday === 0 && totalHabits > 0 ? 'All done for today!' : `${pendingToday} pending today`}
              icon="✅"
              tone="emerald"
            />
            <StatCard
              label="Top Active Streak"
              value={bestCurrentStreak}
              hint={`All-time best: ${longestEverStreak}`}
              icon="🔥"
              tone="amber"
            />
            <StatCard
              label="Weekly Consistency"
              value={`${weeklyReport?.weeklyCompletionPercentage ?? 0}%`}
              hint={`${weeklyReport?.totalCheckIns ?? 0} check-ins last 7 days`}
              icon="📈"
              tone="sky"
            />
          </div>

          {totalHabits === 0 ? (
            <EmptyState
              icon="🚀"
              title="No habits tracked yet"
              description="Create your first daily or weekly habit to begin tracking check-ins, building streaks, and generating reports."
              action={
                <Link to="/habits/new" className="btn btn-primary">
                  + Create Your First Habit
                </Link>
              }
            />
          ) : (
            <div className="dashboard-split">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Today&apos;s Daily Check-Ins</h2>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Click the check button to mark a habit complete for today
                    </span>
                  </div>
                  <span className="badge badge-indigo">{todayPercent}% done</span>
                </div>

                <div style={{ marginBottom: '1.15rem' }}>
                  <ProgressBar
                    label={`Daily Goal Progress (${completedToday}/${totalHabits})`}
                    value={completedToday}
                    max={totalHabits}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  {habits.map((habit) => {
                    const isBusy = checkingId === habit._id;
                    return (
                      <div
                        key={habit._id}
                        className={`checklist-item ${habit.completedToday ? 'completed' : ''}`}
                      >
                        <div className="checklist-left">
                          <button
                            type="button"
                            className={`check-toggle-btn ${habit.completedToday ? 'checked' : ''}`}
                            onClick={() => handleToggleCheckIn(habit)}
                            disabled={isBusy}
                            aria-label={
                              habit.completedToday
                                ? `Undo check-in for ${habit.name}`
                                : `Mark ${habit.name} as completed`
                            }
                          >
                            {isBusy ? '·' : '✓'}
                          </button>
                          <div style={{ minWidth: 0 }}>
                            <Link
                              to={`/habits/${habit._id}`}
                              style={{
                                fontWeight: 700,
                                fontSize: '0.96rem',
                                textDecoration: habit.completedToday ? 'line-through' : 'none',
                                color: habit.completedToday ? 'var(--text-secondary)' : 'var(--text-primary)',
                              }}
                            >
                              {habit.name}
                            </Link>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                              <span style={{ textTransform: 'capitalize' }}>{habit.frequency}</span>
                              <span>·</span>
                              <span>
                                Target: {habit.target}
                                {habit.frequency === 'weekly' ? ' days/wk' : ''}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
                          <StreakBadge count={habit.currentStreak || 0} unit={habit.streakUnit || 'days'} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Last 7 Days Summary</h2>
                    <Link to="/reports" style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                      Full Report →
                    </Link>
                  </div>
                  {weeklyReport?.dailySummary ? (
                    <div className="bar-chart" style={{ height: 175 }}>
                      {weeklyReport.dailySummary.map((day) => (
                        <div key={day.date} className="bar-col" title={`${day.date}: ${day.completed}/${day.expected}`}>
                          <span className="bar-value-label">{day.completed}</span>
                          <div className="bar-track" style={{ height: 110 }}>
                            <div
                              className="bar-fill"
                              style={{ height: `${Math.max(4, day.percentage)}%` }}
                            />
                          </div>
                          <span className="bar-day-label">{day.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Check in to populate your 7-day chart.
                    </p>
                  )}
                </div>

                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Streak Leaderboard</h2>
                    <Link to="/habits" style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                      All Habits →
                    </Link>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {[...habits]
                      .sort((a, b) => (b.currentStreak || 0) - (a.currentStreak || 0))
                      .slice(0, 4)
                      .map((h) => (
                        <Link
                          key={h._id}
                          to={`/habits/${h._id}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.65rem 0.8rem',
                            borderRadius: '10px',
                            background: 'var(--bg-page)',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{h.name}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              Longest: {h.longestStreak || 0} {h.streakUnit}
                            </div>
                          </div>
                          <StreakBadge count={h.currentStreak || 0} unit={h.streakUnit} />
                        </Link>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
