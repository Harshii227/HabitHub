import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import CalendarTracker from '../components/CalendarTracker.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { fetchMonthlyReport, fetchWeeklyReport } from '../services/reportService.js';
import { getLocalDateString, getLocalMonthString } from '../services/apiClient.js';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('weekly');
  const [weekEndDate, setWeekEndDate] = useState(getLocalDateString());
  const [month, setMonth] = useState(getLocalMonthString());

  const [weekly, setWeekly] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [wRes, mRes] = await Promise.all([
        fetchWeeklyReport(weekEndDate),
        fetchMonthlyReport(month),
      ]);
      setWeekly(wRes.report);
      setMonthly(mRes.report);
    } catch (err) {
      setError(err.message || 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  }, [weekEndDate, month]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Performance Reports</h1>
          <p className="page-subtitle">
            Weekly and monthly analytics powered by MongoDB Aggregation Pipelines.
          </p>
        </div>

        <div className="tabs-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'weekly'}
            className={`tab-btn ${activeTab === 'weekly' ? 'active' : ''}`}
            onClick={() => setActiveTab('weekly')}
          >
            Weekly Report
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'monthly'}
            className={`tab-btn ${activeTab === 'monthly' ? 'active' : ''}`}
            onClick={() => setActiveTab('monthly')}
          >
            Monthly Report
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Aggregating your habit reports..." />
      ) : activeTab === 'weekly' && weekly ? (
        <>
          <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
            <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Window: {weekly.startDate} to {weekly.endDate}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label htmlFor="week-end-picker" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Week Ending:
              </label>
              <input
                id="week-end-picker"
                type="date"
                className="form-input"
                value={weekEndDate}
                onChange={(e) => setWeekEndDate(e.target.value)}
                style={{ width: 'auto' }}
              />
            </div>
          </div>

          <div className="stats-grid">
            <StatCard
              label="Total Habits"
              value={weekly.totalHabits}
              hint="Active in selected week"
              icon="🎯"
              tone="indigo"
            />
            <StatCard
              label="Completed Habits"
              value={weekly.completedHabits}
              hint={`${weekly.totalCheckIns} total check-ins`}
              icon="✅"
              tone="emerald"
            />
            <StatCard
              label="Missed Habits"
              value={weekly.missedHabits}
              hint={`${weekly.missedCheckIns} missed check-in slots`}
              icon="⚠️"
              tone="rose"
            />
            <StatCard
              label="Weekly Completion"
              value={`${weekly.weeklyCompletionPercentage}%`}
              hint={`${weekly.totalCheckIns} / ${weekly.expectedCheckIns} expected`}
              icon="📈"
              tone="amber"
            />
          </div>

          {weekly.totalHabits === 0 ? (
            <EmptyState
              icon="📊"
              title="No habits found for this week"
              description="Create a habit and record check-ins to view weekly completion charts."
              action={
                <Link to="/habits/new" className="btn btn-primary">
                  + Add Habit
                </Link>
              }
            />
          ) : (
            <div className="dashboard-split">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Daily Completion Summary</h2>
                  <span className="badge badge-indigo">7 Days</span>
                </div>

                <div className="bar-chart">
                  {weekly.dailySummary.map((day) => (
                    <div
                      key={day.date}
                      className="bar-col"
                      title={`${day.date}: ${day.completed}/${day.expected} (${day.percentage}%)`}
                    >
                      <span className="bar-value-label">{day.percentage}%</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ height: `${Math.max(4, day.percentage)}%` }}
                        />
                      </div>
                      <span className="bar-day-label">{day.label}</span>
                    </div>
                  ))}
                </div>

                <div className="table-wrap" style={{ marginTop: '1.25rem' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Day</th>
                        <th>Completed</th>
                        <th>Missed</th>
                        <th>Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {weekly.dailySummary.map((day) => (
                        <tr key={day.date}>
                          <td style={{ fontWeight: 600 }}>{day.date}</td>
                          <td>{day.label}</td>
                          <td>{day.completed}</td>
                          <td>{day.missed}</td>
                          <td>
                            <span className={`badge ${day.percentage >= 70 ? 'badge-emerald' : 'badge-slate'}`}>
                              {day.percentage}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                  Habit Breakdown
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {weekly.habitBreakdown.map((item) => (
                    <div key={item.habitId}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <Link to={`/habits/${item.habitId}`} style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {item.name}
                        </Link>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {item.completed} / {item.expected}
                        </span>
                      </div>
                      <ProgressBar value={item.completed} max={item.expected || 1} showPercent={false} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        monthly && (
          <>
            <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
              <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Month: {monthly.startDate} to {monthly.endDate}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <label htmlFor="month-picker" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  Select Month:
                </label>
                <input
                  id="month-picker"
                  type="month"
                  className="form-input"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  style={{ width: 'auto' }}
                />
              </div>
            </div>

            <div className="stats-grid">
              <StatCard
                label="Total Check-Ins"
                value={monthly.totalCheckIns}
                hint={`Out of ${monthly.expectedCheckIns} expected`}
                icon="🔥"
                tone="indigo"
              />
              <StatCard
                label="Completed Habits"
                value={`${monthly.completedHabits} / ${monthly.totalHabits}`}
                hint="Active habits with check-ins"
                icon="✅"
                tone="emerald"
              />
              <StatCard
                label="Monthly Completion"
                value={`${monthly.monthlyCompletionPercentage}%`}
                hint="Consistency score"
                icon="📊"
                tone="sky"
              />
              <StatCard
                label="Best Performing Habit"
                value={monthly.bestPerformingHabit ? monthly.bestPerformingHabit.name : '—'}
                hint={
                  monthly.bestPerformingHabit
                    ? `${monthly.bestPerformingHabit.checkIns} check-ins (${monthly.bestPerformingHabit.completionRate}%)`
                    : 'No check-ins this month'
                }
                icon="🏆"
                tone="amber"
              />
            </div>

            <div className="dashboard-split">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Monthly Progress Summary</h2>
                  <span className="badge badge-indigo">{monthly.month}</span>
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <ProgressBar
                    label="Overall Monthly Completion"
                    value={monthly.monthlyCompletionPercentage}
                    max={100}
                  />
                </div>

                {monthly.habitBreakdown.length === 0 ? (
                  <EmptyState
                    icon="📅"
                    title="No habits active in this month"
                    description="Create a habit or select a different month."
                  />
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Habit</th>
                          <th>Frequency</th>
                          <th>Check-Ins</th>
                          <th>Completion Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {monthly.habitBreakdown.map((item) => (
                          <tr key={item.habitId}>
                            <td>
                              <Link to={`/habits/${item.habitId}`} style={{ fontWeight: 600 }}>
                                {item.name}
                              </Link>
                            </td>
                            <td>
                              <span className="badge badge-slate">{item.frequency}</span>
                            </td>
                            <td>
                              {item.checkIns} / {item.expected}
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  item.completionRate >= 75
                                    ? 'badge-emerald'
                                    : item.completionRate >= 40
                                      ? 'badge-amber'
                                      : 'badge-slate'
                                }`}
                              >
                                {item.completionRate}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <CalendarTracker
                title="Monthly Calendar Heatmap"
                dailySummary={monthly.dailySummary}
                month={month}
                onMonthChange={setMonth}
              />
            </div>
          </>
        )
      )}
    </Layout>
  );
}
