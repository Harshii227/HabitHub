import { Link } from 'react-router-dom';
import StreakBadge from './StreakBadge.jsx';

export default function HabitCard({
  habit,
  onCheckIn,
  onUndoCheckIn,
  onDeleteRequest,
  checkingId,
}) {
  const isBusy = checkingId === habit._id;

  return (
    <article className={`card card-hover habit-card ${habit.completedToday ? 'is-completed' : ''}`}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className={`badge ${habit.frequency === 'daily' ? 'badge-indigo' : 'badge-amber'}`}>
              {habit.frequency}
            </span>
            <span className="badge badge-slate">
              Target: {habit.target}
              {habit.frequency === 'weekly' ? '/wk' : ''}
            </span>
          </div>
          <StreakBadge count={habit.currentStreak || 0} unit={habit.streakUnit || 'days'} />
        </div>

        <Link to={`/habits/${habit._id}`} style={{ display: 'block', marginTop: '0.85rem' }}>
          <h3 className="habit-card-title">{habit.name}</h3>
        </Link>
        <p className="habit-card-desc">
          {habit.description || 'No description added yet. Stay consistent every day!'}
        </p>
      </div>

      <div className="habit-metrics-row">
        <div className="habit-metric">
          <div className="habit-metric-val">{habit.currentStreak || 0}</div>
          <div className="habit-metric-lbl">Current</div>
        </div>
        <div className="habit-metric">
          <div className="habit-metric-val">{habit.longestStreak || 0}</div>
          <div className="habit-metric-lbl">Best</div>
        </div>
        <div className="habit-metric">
          <div className="habit-metric-val">{habit.totalCompletions || 0}</div>
          <div className="habit-metric-lbl">Total</div>
        </div>
      </div>

      <div className="habit-card-footer">
        {habit.completedToday ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span className="badge badge-emerald">✓ Done Today</span>
            {habit.todayCheckInId && onUndoCheckIn && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onUndoCheckIn(habit)}
                disabled={isBusy}
                title="Undo today's check-in"
              >
                Undo
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-emerald btn-sm"
            onClick={() => onCheckIn(habit)}
            disabled={isBusy}
          >
            {isBusy ? 'Saving...' : '✓ Check In'}
          </button>
        )}

        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <Link to={`/habits/${habit._id}`} className="btn btn-secondary btn-sm">
            Details
          </Link>
          <Link to={`/habits/${habit._id}/edit`} className="btn btn-ghost btn-sm">
            Edit
          </Link>
          {onDeleteRequest && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--rose)' }}
              onClick={() => onDeleteRequest(habit)}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
