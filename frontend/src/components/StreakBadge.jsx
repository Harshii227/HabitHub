export default function StreakBadge({ count = 0, unit = 'days', label }) {
  const unitLabel = count === 1 ? unit.replace(/s$/, '') : unit;
  return (
    <span className={`streak-pill ${count > 0 ? 'active-streak' : ''}`}>
      <span aria-hidden="true">🔥</span>
      <span>
        {count} {unitLabel}
        {label ? ` ${label}` : ''}
      </span>
    </span>
  );
}
