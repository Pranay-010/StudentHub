import { useEffect, useMemo, useState } from 'react';
import './App.css';

import AnalyticsChart from './components/AnalyticsChart.jsx';
import CalendarView from './components/CalendarView.jsx';
import DataManager from './components/DataManager.jsx';
import { CourseDirectory, TeacherDirectory } from './components/DirectoryManager.jsx';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import SideBar from './components/SideBar.jsx';
import Stats from './components/Stats.jsx';
import StudentForm from './components/StudentForm.jsx';
import StudentTable from './components/StudentTable.jsx';
import TeacherForm from './components/TeacherForm.jsx';
import seedCsvUrl from './data/studenthub_seed_data_1200.csv?url';
import { loadInitialCollections, parseStudenthubCsv, STORAGE_KEYS } from './data/studenthubData.js';

const EMPTY_FILTERS = { search: '', courseId: 'All', status: 'All' };

async function loadDemoDataset() {
  const response = await fetch(seedCsvUrl);
  if (!response.ok) throw new Error(`Could not load the demo CSV (HTTP ${response.status}).`);
  return parseStudenthubCsv(await response.text());
}

function App() {
  const [initialState] = useState(() => loadInitialCollections(null));
  const [data, setData] = useState(initialState.collections);
  const [source, setSource] = useState(
    initialState.source === 'saved' ? 'Saved browser data'
      : initialState.source === 'error' ? 'Saved data unavailable'
        : 'Loading original demo dataset…',
  );
  const [seedLoading, setSeedLoading] = useState(initialState.source === 'seed-required');
  const [persistenceEnabled, setPersistenceEnabled] = useState(initialState.source === 'saved');
  const [persistenceError, setPersistenceError] = useState(initialState.error || '');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ field: 'studentId', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [toast, setToast] = useState(
    initialState.error ? `Saved data could not be loaded: ${initialState.error}` : '',
  );

  useEffect(() => {
    function updatePersistenceError(event) {
      setPersistenceError(event.detail);
    }

    window.addEventListener('studenthub-storage-status', updatePersistenceError);
    return () => window.removeEventListener('studenthub-storage-status', updatePersistenceError);
  }, []);

  useEffect(() => {
    if (!seedLoading) return undefined;
    let active = true;
    loadDemoDataset()
      .then((collections) => {
        if (!active) return;
        setData(collections);
        setSource('Original StudentHub demo CSV');
        setPersistenceEnabled(true);
        setSeedLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'The demo dataset could not be loaded.';
        setPersistenceError(message);
        setSource('Demo dataset unavailable');
        setToast(`Unable to load the demo dataset: ${message}`);
        setSeedLoading(false);
      });
    return () => {
      active = false;
    };
  }, [seedLoading]);

  useEffect(() => {
    if (!persistenceEnabled) return;
    try {
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        window.localStorage.setItem(key, JSON.stringify(data[name]));
      });
      window.dispatchEvent(new CustomEvent('studenthub-storage-status', { detail: '' }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Browser storage is unavailable.';
      window.dispatchEvent(new CustomEvent('studenthub-storage-status', {
        detail: `Could not save your changes to this browser: ${message}`,
      }));
    }
  }, [data, persistenceEnabled]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const courseById = useMemo(
    () => new Map(data.courses.map((course) => [course.id, course])),
    [data.courses],
  );
  const teacherById = useMemo(
    () => new Map(data.teachers.map((teacher) => [teacher.id, teacher])),
    [data.teachers],
  );
  const enrollmentByStudentId = useMemo(
    () => new Map(data.enrollments.map((enrollment) => [enrollment.studentId, enrollment])),
    [data.enrollments],
  );
  const joinedStudents = useMemo(() => data.students.map((student) => {
    const enrollment = enrollmentByStudentId.get(student.studentId) || {};
    return {
      ...student,
      ...enrollment,
      id: student.id,
      studentId: student.studentId,
      name: student.name,
      email: student.email,
      phone: student.phone,
      courseName: courseById.get(enrollment.courseId)?.name || '',
    };
  }), [data.students, enrollmentByStudentId, courseById]);
  const statuses = useMemo(
    () => [...new Set(data.enrollments.map((enrollment) => enrollment.status).filter(Boolean))].sort(),
    [data.enrollments],
  );
  const filteredStudents = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const filtered = joinedStudents.filter((student) => {
      const matchesSearch = !query
        || [student.studentId, student.name, student.email, student.courseName]
          .some((value) => String(value || '').toLowerCase().includes(query));
      const matchesCourse = filters.courseId === 'All' || student.courseId === filters.courseId;
      const matchesStatus = filters.status === 'All' || student.status === filters.status;
      return matchesSearch && matchesCourse && matchesStatus;
    });

    return filtered.sort((first, second) => {
      const firstValue = first[sort.field] ?? '';
      const secondValue = second[sort.field] ?? '';
      const comparison = typeof firstValue === 'number' && typeof secondValue === 'number'
        ? firstValue - secondValue
        : String(firstValue).localeCompare(String(secondValue), undefined, { numeric: true, sensitivity: 'base' });
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [joinedStudents, filters, sort]);
  const visibleStudents = filteredStudents.slice((page - 1) * pageSize, page * pageSize);

  function showToast(message) {
    setToast(message);
  }

  function changeFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(1);
  }

  function changeSort(field) {
    setSort((current) => ({
      field,
      direction: current.field === field && current.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  }

  function openAddStudent() {
    setEditingStudent(null);
    setFormOpen(true);
  }

  function openEditStudent(student) {
    setEditingStudent(data.students.find((record) => record.id === student.id) || student);
    setFormOpen(true);
  }

  function saveStudent({ student, enrollment }) {
    if (editingStudent) {
      setData((current) => ({
        ...current,
        students: current.students.map((record) => (
          record.id === editingStudent.id ? student : record
        )),
        enrollments: current.enrollments.map((record) => (
          record.studentId === editingStudent.studentId ? enrollment : record
        )),
      }));
      showToast('Student information updated successfully.');
    } else {
      setData((current) => ({
        ...current,
        students: [...current.students, student],
        enrollments: [...current.enrollments, enrollment],
      }));
      showToast('Student added successfully.');
    }
    setPersistenceEnabled(true);
    setFormOpen(false);
    setEditingStudent(null);
    setPage(1);
  }

  function confirmDelete() {
    if (!deletingRecord) return;
    if (deletingRecord.type === 'student') {
      const studentId = deletingRecord.record.studentId;
      setData((current) => ({
        ...current,
        students: current.students.filter((student) => student.id !== deletingRecord.record.id),
        enrollments: current.enrollments.filter((record) => record.studentId !== studentId),
      }));
      showToast(`${deletingRecord.record.name} and its enrollment were deleted.`);
    } else {
      const teacherId = deletingRecord.record.id;
      setData((current) => ({
        ...current,
        teachers: current.teachers.filter((teacher) => teacher.id !== teacherId),
        enrollments: current.enrollments.map((record) => (
          record.teacherId === teacherId ? { ...record, teacherId: '' } : record
        )),
      }));
      showToast(`${deletingRecord.record.name} was removed; linked enrollments are now unassigned.`);
    }
    setDeletingRecord(null);
    setPersistenceEnabled(true);
  }

  function openStudentDetails(student) {
    const enrollment = enrollmentByStudentId.get(student.studentId) || {};
    const entries = [
      ['Student ID', student.studentId],
      ['Email', student.email],
      ['Phone', student.phone],
      ['Gender', student.gender],
      ['Date of Birth', student.dateOfBirth],
      ['Course', courseById.get(enrollment.courseId)?.name],
      ['Teacher', teacherById.get(enrollment.teacherId)?.name],
      ['Academic Year', enrollment.academicYear],
      ['Enrollment Date', enrollment.enrollmentDate],
      ['Status', enrollment.status],
      ['Performance', `${enrollment.performance ?? 0}%`],
      ['Attendance', `${enrollment.attendance ?? 0}%`],
      ['Guardian', student.guardianName],
      ['Guardian Phone', student.guardianPhone],
      ['Address', [student.address, student.city, student.state, student.postalCode].filter(Boolean).join(', ')],
      ['Emergency Contact', student.emergencyContactName],
      ['Emergency Contact Phone', student.emergencyContactPhone],
      ['Fees Paid', `₹${Number(enrollment.feesPaid || 0).toLocaleString('en-IN')}`],
      ['Fees Due', `₹${Number(enrollment.feesDue || 0).toLocaleString('en-IN')}`],
      ['Notes', enrollment.notes],
    ];
    setViewingRecord({ type: 'student', title: student.name, entries });
  }

  function openTeacherDetails(teacher) {
    const entries = [
      ['Teacher ID', teacher.id],
      ['Email', teacher.email],
      ['Phone', teacher.phone],
      ['Department', teacher.department],
      ['Specialization', teacher.specialization],
      ['Experience', `${teacher.experience} years`],
      ['Status', teacher.status],
      ['City', teacher.city],
      ['State', teacher.state],
      ['Assigned Enrollments', data.enrollments.filter((item) => item.teacherId === teacher.id).length],
    ];
    setViewingRecord({ type: 'teacher', title: teacher.name, entries });
  }

  function saveTeacher(updatedTeacher) {
    setData((current) => ({
      ...current,
      teachers: current.teachers.map((teacher) => (
        teacher.id === updatedTeacher.id ? updatedTeacher : teacher
      )),
    }));
    setEditingTeacher(null);
    setPersistenceEnabled(true);
    showToast('Teacher information updated successfully.');
  }

  async function selectCsvFile(file) {
    try {
      const collections = parseStudenthubCsv(await file.text());
      setPendingImport({ collections, source: file.name });
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'The CSV could not be imported.');
    }
  }

  async function prepareDemoReload() {
    try {
      setPendingImport({
        collections: await loadDemoDataset(),
        source: 'Original StudentHub demo CSV',
      });
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'The original demo CSV could not be loaded.');
    }
  }

  function confirmImport() {
    if (!pendingImport) return;
    setData(pendingImport.collections);
    setSource(pendingImport.source);
    setPersistenceEnabled(true);
    setPendingImport(null);
    setFilters(EMPTY_FILTERS);
    setPage(1);
    showToast(`Imported ${pendingImport.collections.students.length.toLocaleString()} students, ${pendingImport.collections.teachers.length} teachers, and ${pendingImport.collections.courses.length} courses.`);
  }

  const dataCounts = {
    students: data.students.length,
    teachers: data.teachers.length,
    courses: data.courses.length,
    enrollments: data.enrollments.length,
  };

  return (
    <div className="dashboard">
      <SideBar />
      <main className="main-content">
        <Header onNotice={(type) => showToast(`${type}: there are no new ${type.toLowerCase()}.`)} />

        <section className="welcome-section" id="dashboard">
          <div>
            <p className="modal-eyebrow">StudentHub Administration</p>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here&apos;s what&apos;s happening today.</p>
          </div>
          <button className="primary-button" type="button" onClick={openAddStudent}>
            <span aria-hidden="true">＋</span> Add Student
          </button>
        </section>

        {seedLoading && <p className="loading-banner" role="status">Loading the original demo dataset…</p>}
        {persistenceError && <p className="storage-warning" role="alert">{persistenceError}</p>}
        <Stats
          students={data.students}
          teachers={data.teachers}
          courses={data.courses}
          enrollments={data.enrollments}
        />
        <AnalyticsChart enrollments={data.enrollments} courses={data.courses} />

        <section className="students-section" id="students">
          <div className="section-heading">
            <div>
              <h2>Students</h2>
              <p>Search, filter, sort, and manage {data.students.length.toLocaleString()} student records.</p>
            </div>
            <button className="outline-button" type="button" onClick={openAddStudent}>＋ Add Student</button>
          </div>
          <SearchBar
            filters={filters}
            onChange={changeFilters}
            courses={data.courses}
            statuses={statuses}
          />
          <StudentTable
            students={visibleStudents}
            totalStudents={data.students.length}
            totalFiltered={filteredStudents.length}
            page={page}
            pageSize={pageSize}
            sortBy={sort.field}
            sortDirection={sort.direction}
            onSort={changeSort}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            onView={openStudentDetails}
            onEdit={openEditStudent}
            onDelete={(student) => setDeletingRecord({ type: 'student', record: student })}
            onAdd={openAddStudent}
          />
        </section>

        <TeacherDirectory
          teachers={data.teachers}
          enrollments={data.enrollments}
          onView={openTeacherDetails}
          onEdit={setEditingTeacher}
          onDelete={(teacher, assignedCount) => setDeletingRecord({ type: 'teacher', record: teacher, assignedCount })}
        />
        <CourseDirectory courses={data.courses} enrollments={data.enrollments} />
        <CalendarView enrollments={data.enrollments} />
        <DataManager
          counts={dataCounts}
          source={source}
          disabled={seedLoading}
          onSelectFile={selectCsvFile}
          onReloadDemo={prepareDemoReload}
        />
      </main>

      {formOpen && (
        <StudentForm
          student={editingStudent}
          enrollment={editingStudent
            ? enrollmentByStudentId.get(editingStudent.studentId)
            : null}
          students={data.students}
          courses={data.courses}
          teachers={data.teachers}
          onSubmit={saveStudent}
          onClose={() => {
            setFormOpen(false);
            setEditingStudent(null);
          }}
        />
      )}

      {editingTeacher && (
        <TeacherForm
          teacher={editingTeacher}
          onSubmit={saveTeacher}
          onClose={() => setEditingTeacher(null)}
        />
      )}

      {viewingRecord && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setViewingRecord(null)}>
          <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="record-details-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="modal-eyebrow">{viewingRecord.type === 'student' ? 'Student Profile' : 'Teacher Profile'}</p>
                <h2 id="record-details-title">{viewingRecord.title}</h2>
              </div>
              <button className="icon-button" type="button" aria-label="Close details" onClick={() => setViewingRecord(null)}>×</button>
            </div>
            <div className="detail-grid">
              {viewingRecord.entries.map(([label, value]) => (
                <div className="detail-item" key={label}>
                  <span>{label}</span>
                  <strong>{value || '—'}</strong>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="outline-button" type="button" onClick={() => setViewingRecord(null)}>Close</button>
            </div>
          </section>
        </div>
      )}

      {deletingRecord && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setDeletingRecord(null)}>
          <section className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="confirm-icon" aria-hidden="true">!</div>
            <h2 id="delete-title">Delete {deletingRecord.type}?</h2>
            <p>
              <strong>{deletingRecord.record.name}</strong> ({deletingRecord.record.id || deletingRecord.record.studentId}) will be removed.
              {deletingRecord.type === 'teacher' && deletingRecord.assignedCount > 0
                ? ` ${deletingRecord.assignedCount} linked enrollments will remain, but will no longer have an assigned teacher.`
                : deletingRecord.type === 'student'
                  ? ' The related enrollment record will also be removed.'
                  : ''}
            </p>
            <div className="modal-actions">
              <button className="outline-button" type="button" onClick={() => setDeletingRecord(null)}>Cancel</button>
              <button className="danger-button" type="button" onClick={confirmDelete}>Delete {deletingRecord.type}</button>
            </div>
          </section>
        </div>
      )}

      {pendingImport && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setPendingImport(null)}>
          <section className="confirm-modal import-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="import-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="confirm-icon" aria-hidden="true">↻</div>
            <h2 id="import-title">Replace current data?</h2>
            <p>
              Import <strong>{pendingImport.source}</strong> with {pendingImport.collections.students.length.toLocaleString()} students, {pendingImport.collections.teachers.length} teachers, {pendingImport.collections.courses.length} courses, and {pendingImport.collections.enrollments.length.toLocaleString()} enrollments? Existing browser data will be replaced.
            </p>
            <div className="modal-actions">
              <button className="outline-button" type="button" onClick={() => setPendingImport(null)}>Cancel</button>
              <button className="danger-button" type="button" onClick={confirmImport}>Replace Data</button>
            </div>
          </section>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default App;
