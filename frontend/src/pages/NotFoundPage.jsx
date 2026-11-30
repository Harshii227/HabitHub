import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center', maxWidth: 460 }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🧭</div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.4rem' }}>404</h1>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.6rem' }}>Page Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="btn btn-primary">
            {isAuthenticated ? 'Go to Dashboard' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  );
}
