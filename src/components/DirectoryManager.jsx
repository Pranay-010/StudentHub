import { useMemo, useState } from 'react';

function TeacherDirectory({ teachers, enrollments, onView, onEdit, onDelete }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const statuses = [...new Set(teachers.map((teacher) => teacher.status).filter(Boolean))].sort();
  const search = query.trim().toLowerCase();
  const visibleTeachers = teachers.filter((teacher) => {
    const searchable = [
      teacher.id, teacher.name, teacher.email, teacher.phone,
      teacher.department, teacher.specialization, teacher.city, teacher.state,
    ].join(' ').toLowerCase();
    return (!search || searchable.includes(search))
      && (status === 'All' || teacher.status === status);
  });

  return (
    <section className="students-section directory-section" id="teachers">
      <div className="section-heading">
        <div>
          <h2>Teachers</h2>
          <p>{teachers.length} unique teacher records, linked to student enrollments.</p>
        </div>
      </div>
      <div className="directory-filters">
        <label className="search-control">
          <span aria-hidden="true">⌕</span>
          <input aria-label="Search teachers" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, department..." />
        </label>
        <label className="filter-control">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="All">All statuses</option>
            {statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {visibleTeachers.length ? (
        <div className="student-table-wrap">
          <table className="student-table directory-table">
            <thead>
              <tr>
                <th>Teacher ID</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Department</th><th>Specialization</th><th>Experience</th>
                <th>Status</th><th>City / State</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleTeachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td><strong>{teacher.id}</strong></td>
                  <td>{teacher.name}</td>
                  <td>{teacher.email || '—'}</td>
                  <td>{teacher.phone || '—'}</td>
                  <td>{teacher.department || '—'}</td>
                  <td>{teacher.specialization || '—'}</td>
                  <td>{teacher.experience} yrs</td>
                  <td>
                    <span className={`status-badge status-${String(teacher.status || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                      {teacher.status || 'Unspecified'}
                    </span>
                  </td>
                  <td>{[teacher.city, teacher.state].filter(Boolean).join(', ') || '—'}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="table-action view-action" onClick={() => onView(teacher)}>View</button>
                      <button type="button" className="table-action" onClick={() => onEdit(teacher)}>Edit</button>
                      <button type="button" className="table-action delete-action" onClick={() => onDelete(teacher, enrollments.filter((item) => item.teacherId === teacher.id).length)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="directory-empty">No teachers match this search or status.</p>}
      <p className="directory-count">Showing {visibleTeachers.length} of {teachers.length} teachers</p>
    </section>
  );
}

function CourseDirectory({ courses, enrollments }) {
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All');
  const departments = [...new Set(courses.map((course) => course.department).filter(Boolean))].sort();
  const visibleCourses = useMemo(() => {
    const search = query.trim().toLowerCase();
    return courses.filter((course) => {
      const searchable = [course.id, course.name, course.department].join(' ').toLowerCase();
      return (!search || searchable.includes(search))
        && (department === 'All' || course.department === department);
    });
  }, [courses, query, department]);
  const courseCounts = useMemo(() => enrollments.reduce((counts, enrollment) => {
    counts.set(enrollment.courseId, (counts.get(enrollment.courseId) || 0) + 1);
    return counts;
  }, new Map()), [enrollments]);

  return (
    <section className="students-section directory-section" id="courses">
      <div className="section-heading">
        <div>
          <h2>Courses</h2>
          <p>{courses.length} courses with enrollment counts calculated from student records.</p>
        </div>
      </div>
      <div className="directory-filters">
        <label className="search-control">
          <span aria-hidden="true">⌕</span>
          <input aria-label="Search courses" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search course or department..." />
        </label>
        <label className="filter-control">
          <span>Department</span>
          <select value={department} onChange={(event) => setDepartment(event.target.value)}>
            <option value="All">All departments</option>
            {departments.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {visibleCourses.length ? (
        <div className="student-table-wrap">
          <table className="student-table">
            <thead>
              <tr><th>Course ID</th><th>Course Name</th><th>Department</th><th>Duration</th><th>Course Fee</th><th>Students Enrolled</th></tr>
            </thead>
            <tbody>
              {visibleCourses.map((course) => (
                <tr key={course.id}>
                  <td><strong>{course.id}</strong></td>
                  <td>{course.name}</td>
                  <td>{course.department || '—'}</td>
                  <td>{course.durationYears ? `${course.durationYears} year${course.durationYears === 1 ? '' : 's'}` : '—'}</td>
                  <td>₹{Number(course.fee || 0).toLocaleString('en-IN')}</td>
                  <td>{courseCounts.get(course.id) || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="directory-empty">No courses match this search or department.</p>}
      <p className="directory-count">Showing {visibleCourses.length} of {courses.length} courses</p>
    </section>
  );
}

export { CourseDirectory, TeacherDirectory };
