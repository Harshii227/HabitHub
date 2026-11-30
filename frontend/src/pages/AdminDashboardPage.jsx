import { useCallback, useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import {
  fetchAdminActivity,
  fetchAdminStats,
  fetchAdminUsers,
} from '../services/adminService.js';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, activityRes] = await Promise.all([
        fetchAdminStats(),
        fetchAdminUsers({ search, role: roleFilter }),
        fetchAdminActivity(20),
      ]);
      setStats(statsRes.stats);
      setUsers(usersRes.users || []);
      setActivity(activityRes.activity || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin analytics.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const maxTrendCount = Math.max(
    1,
    ...(stats?.weeklyCheckInTrend || []).map((t) => t.count)
  );

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Platform-wide monitoring of registered users, habits, check-ins, and live activity.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadAdminData}>
          ↻ Refresh Data
        </button>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading && !stats ? (
        <LoadingSpinner label="Loading platform statistics..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? 0}
              hint={`${stats?.regularUsers ?? 0} users · ${stats?.adminUsers ?? 0} admins`}
              icon="👥"
              tone="indigo"
            />
            <StatCard
              label="Total Habits"
              value={stats?.totalHabits ?? 0}
              hint={`${stats?.dailyHabits ?? 0} daily · ${stats?.weeklyHabits ?? 0} weekly`}
              icon="🎯"
              tone="sky"
            />
            <StatCard
              label="Total Check-Ins"
              value={stats?.totalCheckIns ?? 0}
              hint={`${stats?.todayCheckIns ?? 0} check-ins today`}
              icon="✅"
              tone="emerald"
            />
            <StatCard
              label="Active Users (7d)"
              value={stats?.activeUsersLast7Days ?? 0}
              hint="Users with check-ins this week"
              icon="⚡"
              tone="amber"
            />
          </div>

          <div className="dashboard-split" style={{ marginBottom: '1.5rem' }}>
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Platform Check-Ins (Last 7 Days)</h2>
                <span className="badge badge-emerald">{stats?.todayCheckIns ?? 0} today</span>
              </div>
              <div className="bar-chart">
                {(stats?.weeklyCheckInTrend || []).map((day) => {
                  const pct = Math.round((day.count / maxTrendCount) * 100);
                  return (
                    <div key={day.date} className="bar-col" title={`${day.date}: ${day.count} check-ins`}>
                      <span className="bar-value-label">{day.count}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ height: `${Math.max(4, pct)}%` }} />
                      </div>
                      <span className="bar-day-label">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Platform Activity</h2>
                <span className="badge badge-slate">{activity.length} events</span>
              </div>
              {activity.length === 0 ? (
                <EmptyState
                  icon="📡"
                  title="No platform activity yet"
                  description="Registrations, habits, and check-ins will appear here in real time."
                />
              ) : (
                <div style={{ maxHeight: 310, overflowY: 'auto' }}>
                  {activity.map((item) => (
                    <div key={item.id} className="activity-item">
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                          {item.user?.name || 'Unknown User'}{' '}
                          <span className={`badge ${
                            item.type === 'checkin'
                              ? 'badge-emerald'
                              : item.type === 'habit'
                                ? 'badge-indigo'
                                : 'badge-amber'
                          }`}>
                            {item.type}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                          {item.detail}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header" style={{ flexWrap: 'wrap' }}>
              <div>
                <h2 className="card-title">Registered Users</h2>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {users.length} user(s) matching filter
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <input
                  type="search"
                  className="form-input"
                  placeholder="Search name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: 220 }}
                />
                <select
                  className="form-select"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  style={{ width: 140 }}
                  aria-label="Filter users by role"
                >
                  <option value="">All Roles</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {users.length === 0 ? (
              <EmptyState
                icon="👤"
                title="No users found"
                description="No registered users match your search criteria."
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Habits</th>
                      <th>Check-Ins</th>
                      <th>Last Check-In</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 600 }}>{u.name}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                        <td>
                          <span className={`badge ${u.role === 'admin' ? 'badge-amber' : 'badge-indigo'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td>{u.habitCount}</td>
                        <td>{u.checkInCount}</td>
                        <td>{u.lastCheckInDate || '—'}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
