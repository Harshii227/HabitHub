export default function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'indigo',
}) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      {icon && <div className={`stat-icon-box tone-${tone}`}>{icon}</div>}
    </div>
  );
}
