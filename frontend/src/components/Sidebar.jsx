import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../context/ToastContext.jsx';
import logoSvg from '../assets/logo.svg';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/habits', label: 'My Habits', icon: '✅' },
  { to: '/habits/new', label: 'Add Habit', icon: '➕' },
  { to: '/reports', label: 'Reports', icon: '📈' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('You have been logged out.');
      navigate('/login');
    } catch {
      toast.error('Failed to log out cleanly.');
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <NavLink to="/" className="sidebar-brand" onClick={onClose}>
          <img src={logoSvg} alt="HabitHub logo" width={36} height={36} />
          <div>
            <span className="sidebar-brand-title">HabitHub</span>
            <span className="sidebar-brand-sub">Consistency & Streaks</span>
          </div>
        </NavLink>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="sidebar-section-label">Workspace</div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/habits'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="sidebar-section-label">Administration</div>
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="nav-icon" aria-hidden="true">
                  🛡️
                </span>
                <span>Admin Dashboard</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-meta-name">{user?.name}</div>
              <div className="user-meta-role">{user?.role} account</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
