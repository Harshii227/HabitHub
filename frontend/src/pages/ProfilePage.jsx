import { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../context/ToastContext.jsx';
import { fetchCurrentUser } from '../services/authService.js';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState({ habitCount: 0, checkInCount: 0 });
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const res = await fetchCurrentUser();
        if (active) {
          setStats(res.stats || { habitCount: 0, checkInCount: 0 });
          if (res.user?.name) setName(res.user.name);
        }
      } catch {
        // Use auth context user as fallback
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword && !currentPassword) {
      setError('Please enter your current password to change your password.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recently';

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account settings and view personal activity.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={logout}>
          Sign Out
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your profile..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard label="Account Role" value={user?.role?.toUpperCase()} hint="Access level" icon="🛡️" tone="indigo" />
            <StatCard label="Total Habits" value={stats.habitCount} hint="Created habits" icon="🎯" tone="sky" />
            <StatCard label="Total Check-Ins" value={stats.checkInCount} hint="Lifetime completions" icon="✅" tone="emerald" />
            <StatCard label="Member Since" value={joinedDate} hint={user?.email} icon="📅" tone="amber" />
          </div>

          <div className="card" style={{ maxWidth: 620 }}>
            <h2 className="card-title" style={{ marginBottom: '1rem' }}>
              Account Details &amp; Security
            </h2>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                {error}
              </div>
            )}

            <form className="form-stack" onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label className="form-label" htmlFor="profile-name">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-email">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-input"
                  value={user?.email || ''}
                  disabled
                />
                <span className="form-hint">Email address is fixed to your account.</span>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.4rem 0' }} />

              <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>Change Password (Optional)</h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="current-password">
                    Current Password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    className="form-input"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-password">
                    New Password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    className="form-input"
                    placeholder="Min 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </Layout>
  );
}
