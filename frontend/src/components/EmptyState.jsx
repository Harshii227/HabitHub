export default function EmptyState({
  icon = '🌱',
  title,
  description,
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        {icon}
      </div>
      <h3 style={{ marginBottom: '0.4rem', fontSize: '1.1rem' }}>{title}</h3>
      {description && (
        <p style={{ color: 'var(--text-secondary)', maxWidth: 420, margin: '0 auto 1.2rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
