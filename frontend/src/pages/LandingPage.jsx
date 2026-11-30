import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import logoSvg from '../assets/logo.svg';

const FEATURES = [
  {
    icon: '🔥',
    title: 'Smart Streak Tracking',
    desc: 'Automatic current and longest streak calculations for both daily and weekly habits with timezone-safe calendar handling.',
  },
  {
    icon: '✅',
    title: 'Duplicate-Proof Check-Ins',
    desc: 'One-click daily completion tracking backed by MongoDB compound unique indexes so your progress stays accurate.',
  },
  {
    icon: '📊',
    title: 'Weekly & Monthly Reports',
    desc: 'MongoDB Aggregation Pipelines power real-time completion percentages, daily trends, and best-performing habit insights.',
  },
  {
    icon: '📅',
    title: 'Interactive Calendar Grid',
    desc: 'Visualize your consistency across every day of the month and inspect complete check-in history per habit.',
  },
  {
    icon: '🔐',
    title: 'Secure JWT & Refresh Flow',
    desc: 'Industry-standard bcrypt password hashing, short-lived access tokens, and rotating refresh tokens.',
  },
  {
    icon: '🛡️',
    title: 'Role-Based Admin Panel',
    desc: 'Dedicated admin analytics to monitor registered users, platform habits, check-in trends, and live activity.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <header className="public-nav">
        <div className="public-nav-inner">
          <Link to="/" className="brand-link">
            <img src={logoSvg} alt="HabitHub logo" width={36} height={36} />
            <span>HabitHub</span>
          </Link>
          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  Go to Dashboard
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="btn btn-secondary btn-sm">
                    Admin Panel
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="hero-section">
        <div>
          <span className="hero-eyebrow">⚡ Full-Stack Habit & Streak Tracker</span>
          <h1 className="hero-title">
            Build Unbreakable{' '}
            <span className="hero-gradient-text">Daily Habits</span> &amp; Track Every Streak
          </h1>
          <p className="hero-desc">
            HabitHub helps you turn daily intentions into lasting routines. Create personalized
            habits, check in effortlessly each day, protect your streaks, and explore weekly &amp;
            monthly consistency reports.
          </p>
          <div className="hero-cta">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Open My Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Start Tracking Free →
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In to Account
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-preview-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                TODAY&apos;S MOMENTUM
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>4 of 5 Habits Done</div>
            </div>
            <span className="streak-pill active-streak">🔥 14 Day Streak</span>
          </div>

          <div className="progress-wrap" style={{ marginBottom: '1.25rem' }}>
            <div className="progress-meta">
              <span>Daily Completion</span>
              <span>80%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: '80%' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {[
              { name: 'Morning DSA Practice', streak: '14 days', done: true },
              { name: 'Read 20 Pages', streak: '9 days', done: true },
              { name: '30-Min Workout', streak: '6 days', done: true },
              { name: 'Evening Journaling', streak: '4 days', done: false },
            ].map((item) => (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.7rem 0.85rem',
                  borderRadius: '10px',
                  background: item.done ? 'var(--emerald-soft)' : 'var(--bg-page)',
                  border: `1px solid ${item.done ? '#a7f3d0' : 'var(--border)'}`,
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {item.done ? '✓ ' : '○ '}
                  {item.name}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#b45309' }}>
                  🔥 {item.streak}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div style={{ textAlign: 'center', marginBottom: '2.2rem' }}>
          <h2 style={{ fontSize: '1.9rem', fontWeight: 800 }}>Everything You Need to Stay Consistent</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
            Engineered with MongoDB, Express, React, and Node.js for speed, security, and real analytics.
          </p>
        </div>
        <div className="grid-3">
          {FEATURES.map((feat) => (
            <div key={feat.title} className="card card-hover">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'var(--primary-soft)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.35rem',
                  marginBottom: '0.9rem',
                }}
              >
                {feat.icon}
              </div>
              <h3 style={{ fontSize: '1.06rem', marginBottom: '0.4rem' }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '1.5rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.86rem',
          background: 'var(--bg-surface)',
        }}
      >
        HabitHub — Full-Stack MERN Habit Tracker &amp; Streak Analytics Platform
      </footer>
    </div>
  );
}
