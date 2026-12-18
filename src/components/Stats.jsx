
import StatCard from './StatCard.jsx';

function Stats({ students, teachers, courses, enrollments }) {
  const totalStudents = students.length;
  const activeStudents = enrollments.filter((record) => record.status === 'Active').length;
  const average = (field) => {
    const values = enrollments.map((record) => Number(record[field])).filter(Number.isFinite);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  };
  const outstandingFees = enrollments.reduce((sum, record) => sum + (Number(record.feesDue) || 0), 0);

  const statistics = [
    {
      title: 'Total Students',
      value: totalStudents.toLocaleString(),
      icon: '♙',
      change: 'unique student records',
      color: 'purple',
    },
    {
      title: 'Active Students',
      value: activeStudents.toLocaleString(),
      icon: '✓',
      change: 'active enrollments',
      color: 'blue',
    },
    {
      title: 'Teachers',
      value: teachers.length.toLocaleString(),
      icon: '♧',
      change: 'unique teacher records',
      color: 'pink',
    },
    {
      title: 'Courses',
      value: courses.length.toLocaleString(),
      icon: '▣',
      change: 'available courses',
      color: 'blue',
    },
    {
      title: 'Average Attendance',
      value: `${average('attendance').toFixed(1)}%`,
      icon: '◷',
      change: 'across all enrollments',
      color: 'pink',
    },
    {
      title: 'Average Performance',
      value: `${average('performance').toFixed(1)}%`,
      icon: '▥',
      change: 'across all enrollments',
      color: 'pink',
    },
    {
      title: 'Outstanding Fees',
      value: `₹${outstandingFees.toLocaleString('en-IN')}`,
      icon: '₹',
      change: 'total fees due',
      color: 'purple',
    },
  ];

  return (
    <section className="stats-grid">
      {statistics.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          icon={item.icon}
          change={item.change}
          color={item.color}
        />
      ))}
    </section>
  );
}

export default Stats;
