
function StatCard({ title, value, icon, change, color }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <p>{title}</p>

        <div className={`stat-icon ${color}`}>
          {icon}
        </div>
      </div>

      <h2>{value}</h2>

      <p className="stat-change">
        <span>↗</span> {change}
      </p>
    </div>
  );
}

export default StatCard;
