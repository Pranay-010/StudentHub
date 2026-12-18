function StudentTable({
  students,
  totalStudents,
  totalFiltered,
  page,
  pageSize,
  sortBy,
  sortDirection,
  onSort,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
  onAdd,
}) {
  if (totalStudents === 0) {
    return (
      <div className="student-empty-state">
        <div className="empty-state-icon" aria-hidden="true">♙</div>
        <h3>No students registered yet</h3>
        <p>Import the demo data or add your first student.</p>
        <button type="button" className="primary-button" onClick={onAdd}>＋ Add Student</button>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="student-empty-state">
        <div className="empty-state-icon" aria-hidden="true">⌕</div>
        <h3>No matching students</h3>
        <p>Try changing your search or filters.</p>
      </div>
    );
  }

  const pageCount = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const sortLabel = (label, field) => (
    <button className="sort-button" type="button" onClick={() => onSort(field)}>
      {label} {sortBy === field ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
    </button>
  );

  return (
    <>
      <div className="student-table-wrap">
        <table className="student-table">
          <thead>
            <tr>
              <th>{sortLabel('Student ID', 'studentId')}</th>
              <th>{sortLabel('Student Name', 'name')}</th>
              <th>Email</th>
              <th>Course</th>
              <th>Phone</th>
              <th>{sortLabel('Performance', 'performance')}</th>
              <th>{sortLabel('Status', 'status')}</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td data-label="Student ID"><strong>{student.studentId}</strong></td>
                <td data-label="Student Name">
                  <div className="student-name-cell">
                    <div className="student-avatar">{String(student.name).trim().charAt(0).toUpperCase()}</div>
                    <span>{student.name}</span>
                  </div>
                </td>
                <td data-label="Email">{student.email}</td>
                <td data-label="Course">{student.courseName || '—'}</td>
                <td data-label="Phone">{student.phone || '—'}</td>
                <td data-label="Performance">
                  <div className="performance-cell">
                    <span>{Number(student.performance || 0).toFixed(1)}%</span>
                    <div className="performance-track">
                      <div style={{ width: `${Math.min(100, Math.max(0, Number(student.performance) || 0))}%` }} />
                    </div>
                  </div>
                </td>
                <td data-label="Status">
                  <span className={`status-badge status-${String(student.status || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                    {student.status || 'Unspecified'}
                  </span>
                </td>
                <td data-label="Actions">
                  <div className="table-actions">
                    <button type="button" className="table-action view-action" onClick={() => onView(student)}>View</button>
                    <button type="button" className="table-action" onClick={() => onEdit(student)}>Edit</button>
                    <button type="button" className="table-action delete-action" onClick={() => onDelete(student)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-pagination">
        <span>
          Showing {Math.min((page - 1) * pageSize + 1, totalFiltered)}–{Math.min(page * pageSize, totalFiltered)} of {totalFiltered.toLocaleString()}
        </span>
        <label>
          Rows
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {[10, 25, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <div className="pagination-buttons">
          <button type="button" className="table-action" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
          <span>Page {page} of {pageCount}</span>
          <button type="button" className="table-action" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>Next</button>
        </div>
      </div>
    </>
  );
}

export default StudentTable;
