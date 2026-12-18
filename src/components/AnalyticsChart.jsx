import { useMemo, useState } from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function AnalyticsChart({ enrollments, courses }) {
  const currentYear = new Date().getFullYear();
  const [period, setPeriod] = useState('this');
  const counts = useMemo(() => {
    const values = new Array(12).fill(0);
    enrollments.forEach((enrollment) => {
      if (!enrollment.enrollmentDate) return;
      const date = new Date(`${enrollment.enrollmentDate}T00:00:00`);
      if (Number.isNaN(date.getTime())) return;
      if (period === 'this' && date.getFullYear() !== currentYear) return;
      if (period === 'previous' && date.getFullYear() !== currentYear - 1) return;
      values[date.getMonth()] += 1;
    });
    return values;
  }, [enrollments, period, currentYear]);
  const max = Math.max(...counts, 1);
  const title = period === 'this' ? `Monthly enrollment — ${currentYear}`
    : period === 'previous' ? `Monthly enrollment — ${currentYear - 1}`
      : 'Monthly enrollment — all time';
  const courseCounts = useMemo(() => enrollments.reduce((result, record) => {
    result.set(record.courseId, (result.get(record.courseId) || 0) + 1);
    return result;
  }, new Map()), [enrollments]);
  const topCourses = [...courses]
    .map((course) => ({ ...course, count: courseCounts.get(course.id) || 0 }))
    .sort((first, second) => second.count - first.count)
    .slice(0, 5);
  const statusCounts = enrollments.reduce((result, record) => {
    const label = record.status || 'Unspecified';
    result.set(label, (result.get(label) || 0) + 1);
    return result;
  }, new Map());

  return (
    <section className="analytics-section" id="reports">
      <div className="section-heading">
        <div>
          <h2>Student Analytics</h2>
          <p>Enrollment activity and student distribution from saved records.</p>
        </div>
        <label className="filter-control analytics-period">
          <span>Period</span>
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="this">This year</option>
            <option value="previous">Previous year</option>
            <option value="all">All time</option>
          </select>
        </label>
      </div>
      <h3 className="chart-title">{title}</h3>
      <div className="analytics-chart" role="img" aria-label={`${title}: ${counts.reduce((sum, value) => sum + value, 0)} enrollments`}>
        <div className="analytics-bars">
          {counts.map((count, index) => {
            const height = count === 0 ? 4 : Math.max(12, (count / max) * 100);
            return (
              <div className="analytics-column" key={MONTHS[index]} title={`${MONTHS[index]}: ${count} enrollments`}>
                <span className="chart-value">{count}</span>
                <div className="analytics-bar" style={{ height: `${height}%` }} />
                <span className="chart-label">{MONTHS[index]}</span>
              </div>
            );
          })}
        </div>
      </div>
      {!enrollments.some((record) => record.enrollmentDate) && (
        <p className="directory-empty">No enrollment dates are available for this chart.</p>
      )}
      <div className="analytics-summaries">
        <div className="distribution-card">
          <h3>Top courses</h3>
          {topCourses.map((course) => (
            <div className="distribution-row" key={course.id}>
              <span>{course.name}</span><strong>{course.count}</strong>
            </div>
          ))}
          {!topCourses.length && <p className="directory-empty">No course data available.</p>}
        </div>
        <div className="distribution-card">
          <h3>Student status</h3>
          {[...statusCounts.entries()].sort((first, second) => second[1] - first[1]).map(([status, count]) => (
            <div className="distribution-row" key={status}>
              <span>{status}</span><strong>{count}</strong>
            </div>
          ))}
          {!statusCounts.size && <p className="directory-empty">No enrollment data available.</p>}
        </div>
      </div>
    </section>
  );
}

export default AnalyticsChart;
