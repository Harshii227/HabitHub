import { useMemo, useState } from 'react';
import { getLocalDateString, getLocalMonthString } from '../services/apiClient.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Calendar-style habit tracking grid.
 * Supports either single-habit completedDates Set or monthly report dailySummary array.
 */
export default function CalendarTracker({
  completedDates = [],
  dailySummary = null,
  month: controlledMonth = null,
  onMonthChange = null,
  title = 'Calendar Activity',
}) {
  const [internalMonth, setInternalMonth] = useState(getLocalMonthString());
  const activeMonth = controlledMonth || internalMonth;
  const todayStr = getLocalDateString();

  const completedSet = useMemo(() => new Set(completedDates), [completedDates]);
  const summaryMap = useMemo(() => {
    if (!dailySummary) return null;
    return new Map(dailySummary.map((d) => [d.date, d]));
  }, [dailySummary]);

  const { year, monthIndex, firstWeekday, daysInMonth } = useMemo(() => {
    const [y, m] = activeMonth.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const total = new Date(y, m, 0).getDate();
    return {
      year: y,
      monthIndex: m - 1,
      firstWeekday: first.getDay(),
      daysInMonth: total,
    };
  }, [activeMonth]);

  const monthLabel = new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta) => {
    const dt = new Date(year, monthIndex + delta, 1);
    const next = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    if (onMonthChange) {
      onMonthChange(next);
    } else {
      setInternalMonth(next);
    }
  };

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({ empty: true, key: `pad-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateStr = `${activeMonth}-${String(day).padStart(2, '0')}`;
    const summaryItem = summaryMap ? summaryMap.get(dateStr) : null;
    let statusClass = '';

    if (summaryItem) {
      if (summaryItem.completed > 0 && summaryItem.expected > 0) {
        statusClass =
          summaryItem.completed >= summaryItem.expected ? 'completed' : 'partial';
      } else if (summaryItem.completed > 0) {
        statusClass = 'completed';
      }
    } else if (completedSet.has(dateStr)) {
      statusClass = 'completed';
    }

    cells.push({
      empty: false,
      key: dateStr,
      day,
      dateStr,
      statusClass,
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
      tooltip: summaryItem
        ? `${dateStr}: ${summaryItem.completed}/${summaryItem.expected} completed`
        : `${dateStr}: ${completedSet.has(dateStr) ? 'Completed' : 'No check-in'}`,
    });
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{monthLabel}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
          >
            ←
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
          >
            →
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="calendar-weekday">
            {wd}
          </div>
        ))}
        {cells.map((cell) =>
          cell.empty ? (
            <div key={cell.key} className="calendar-cell empty" />
          ) : (
            <div
              key={cell.key}
              title={cell.tooltip}
              className={`calendar-cell ${cell.statusClass} ${cell.isToday ? 'today' : ''} ${
                cell.isFuture ? 'future' : ''
              }`}
            >
              <span>{cell.day}</span>
            </div>
          )
        )}
      </div>

      <div
        style={{
          display: 'flex',
          gap: '1rem',
          marginTop: '1rem',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--emerald)' }} />
          Completed
        </span>
        {summaryMap && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#d1fae5', border: '1px solid #6ee7b7' }} />
            Partial
          </span>
        )}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, border: '2px solid var(--primary)' }} />
          Today
        </span>
      </div>
    </div>
  );
}
