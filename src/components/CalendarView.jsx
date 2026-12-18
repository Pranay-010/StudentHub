import { useState } from 'react';

function CalendarView({ enrollments }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const enrollmentCounts = enrollments.reduce((result, record) => {
    if (!record.enrollmentDate) return result;
    const date = new Date(`${record.enrollmentDate}T00:00:00`);
    if (date.getFullYear() === year && date.getMonth() === monthIndex) {
      result.set(date.getDate(), (result.get(date.getDate()) || 0) + 1);
    }
    return result;
  }, new Map());
  const days = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  function moveMonth(offset) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }

  return (
    <section className="students-section calendar-section" id="calendar">
      <div className="section-heading">
        <div>
          <h2>Enrollment Calendar</h2>
          <p>Daily enrollment activity based on recorded enrollment dates.</p>
        </div>
        <div className="calendar-controls">
          <button type="button" className="table-action" aria-label="Previous month" onClick={() => moveMonth(-1)}>‹</button>
          <strong>{month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</strong>
          <button type="button" className="table-action" aria-label="Next month" onClick={() => moveMonth(1)}>›</button>
        </div>
      </div>
      <div className="calendar-grid" role="grid" aria-label="Enrollment calendar">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div className="calendar-weekday" role="columnheader" key={day}>{day}</div>
        ))}
        {days.map((day, index) => (
          <div className={`calendar-day ${day ? '' : 'calendar-day-empty'}`} role="gridcell" key={day || `blank-${index}`}>
            {day && (
              <>
                <span>{day}</span>
                {enrollmentCounts.has(day) && <strong>{enrollmentCounts.get(day)} enrollment{enrollmentCounts.get(day) === 1 ? '' : 's'}</strong>}
              </>
            )}
          </div>
        ))}
      </div>
      <p className="directory-count">
        {enrollmentCounts.size ? `${[...enrollmentCounts.values()].reduce((sum, count) => sum + count, 0)} enrollments this month` : 'No enrollments recorded this month'}
      </p>
    </section>
  );
}

export default CalendarView;
