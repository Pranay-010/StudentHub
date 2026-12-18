import { useState } from 'react';

const initialForm = {
  name: '',
  studentId: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  guardianName: '',
  guardianPhone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  courseId: '',
  teacherId: '',
  academicYear: '',
  enrollmentDate: '',
  status: 'Active',
  performance: '',
  attendance: '',
  feesPaid: '',
  feesDue: '',
  notes: '',
};

function getInitialForm(student, enrollment) {
  if (!student) return initialForm;
  return {
    ...initialForm,
    ...student,
    courseId: enrollment?.courseId || '',
    teacherId: enrollment?.teacherId || '',
    academicYear: enrollment?.academicYear || '',
    enrollmentDate: enrollment?.enrollmentDate || '',
    status: enrollment?.status || 'Active',
    performance: enrollment?.performance ?? '',
    attendance: enrollment?.attendance ?? '',
    feesPaid: enrollment?.feesPaid ?? '',
    feesDue: enrollment?.feesDue ?? '',
    notes: enrollment?.notes || '',
  };
}

function StudentForm({ student, enrollment, students, courses, teachers, onSubmit, onClose }) {
  const [form, setForm] = useState(() => getInitialForm(student, enrollment));
  const [errors, setErrors] = useState({});

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function validate() {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.studentId.trim()) nextErrors.studentId = 'Student ID is required.';
    if (!form.email.trim()) nextErrors.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.phone && !/^[+]?[\d\s-]{7,15}$/.test(form.phone)) {
      nextErrors.phone = 'Enter a valid phone number.';
    }
    if (!form.courseId) nextErrors.courseId = 'Select a course.';
    if (form.performance === '' || form.performance === null) {
      nextErrors.performance = 'Performance is required.';
    } else if (!Number.isFinite(Number(form.performance))
      || Number(form.performance) < 0
      || Number(form.performance) > 100) {
      nextErrors.performance = 'Performance must be between 0 and 100.';
    }
    if (form.attendance !== ''
      && (!Number.isFinite(Number(form.attendance))
        || Number(form.attendance) < 0
        || Number(form.attendance) > 100)) {
      nextErrors.attendance = 'Attendance must be between 0 and 100.';
    }
    ['feesPaid', 'feesDue'].forEach((field) => {
      if (form[field] !== '' && (!Number.isFinite(Number(form[field])) || Number(form[field]) < 0)) {
        nextErrors[field] = 'Fees must be a non-negative number.';
      }
    });

    const duplicateId = students.find(
      (item) => String(item.studentId || '').toLowerCase() === form.studentId.trim().toLowerCase()
        && item.id !== student?.id,
    );
    if (duplicateId) nextErrors.studentId = 'This Student ID is already registered.';

    const duplicateEmail = students.find(
      (item) => String(item.email || '').toLowerCase() === form.email.trim().toLowerCase()
        && item.id !== student?.id,
    );
    if (duplicateEmail) nextErrors.email = 'This email address is already registered.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      student: {
        ...student,
        id: student?.id || form.studentId.trim(),
        studentId: form.studentId.trim(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        gender: form.gender,
        dateOfBirth: form.dateOfBirth,
        guardianName: form.guardianName.trim(),
        guardianPhone: form.guardianPhone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        emergencyContactName: form.emergencyContactName.trim(),
        emergencyContactPhone: form.emergencyContactPhone.trim(),
      },
      enrollment: {
        ...enrollment,
        id: enrollment?.id || `ENR-${form.studentId.trim()}`,
        studentId: form.studentId.trim(),
        courseId: form.courseId,
        teacherId: form.teacherId,
        academicYear: form.academicYear,
        enrollmentDate: form.enrollmentDate,
        status: form.status,
        performance: Number(form.performance),
        attendance: Number(form.attendance) || 0,
        feesPaid: Number(form.feesPaid) || 0,
        feesDue: Number(form.feesDue) || 0,
        notes: form.notes.trim(),
      },
    });
  }

  function handleReset() {
    setForm(getInitialForm(student, enrollment));
    setErrors({});
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="student-form-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">{student ? 'Update record' : 'New registration'}</p>
            <h2 id="student-form-title">{student ? 'Edit Student' : 'Add Student'}</h2>
          </div>
          <button type="button" className="icon-button" aria-label="Close form" onClick={onClose}>×</button>
        </div>

        <form className="student-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <label>
              Full Name *
              <input name="name" value={form.name} onChange={updateField} placeholder="Enter full name" />
              {errors.name && <small className="field-error">{errors.name}</small>}
            </label>
            <label>
              Student ID *
              <input name="studentId" value={form.studentId} onChange={updateField} placeholder="e.g. STU-1001" />
              {errors.studentId && <small className="field-error">{errors.studentId}</small>}
            </label>
            <label>
              Email Address *
              <input name="email" type="email" value={form.email} onChange={updateField} placeholder="student@example.com" />
              {errors.email && <small className="field-error">{errors.email}</small>}
            </label>
            <label>
              Phone Number
              <input name="phone" type="tel" value={form.phone} onChange={updateField} placeholder="+1 555 123 4567" />
              {errors.phone && <small className="field-error">{errors.phone}</small>}
            </label>
            <label>
              Gender
              <select name="gender" value={form.gender} onChange={updateField}>
                <option value="">Select gender</option>
                {[...new Set([form.gender, 'Female', 'Male', 'Non-binary', 'Other', 'Prefer not to say'].filter(Boolean))].map((gender) => <option key={gender}>{gender}</option>)}
              </select>
            </label>
            <label>
              Date of Birth
              <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={updateField} />
            </label>
            <label>
              Guardian Name
              <input name="guardianName" value={form.guardianName} onChange={updateField} />
            </label>
            <label>
              Guardian Phone
              <input name="guardianPhone" type="tel" value={form.guardianPhone} onChange={updateField} />
            </label>
            <label>
              Address
              <input name="address" value={form.address} onChange={updateField} />
            </label>
            <label>
              City
              <input name="city" value={form.city} onChange={updateField} />
            </label>
            <label>
              State
              <input name="state" value={form.state} onChange={updateField} />
            </label>
            <label>
              Postal Code
              <input name="postalCode" value={form.postalCode} onChange={updateField} />
            </label>
            <label>
              Emergency Contact Name
              <input name="emergencyContactName" value={form.emergencyContactName} onChange={updateField} />
            </label>
            <label>
              Emergency Contact Phone
              <input name="emergencyContactPhone" type="tel" value={form.emergencyContactPhone} onChange={updateField} />
            </label>
            <label>
              Course / Department *
              <select name="courseId" value={form.courseId} onChange={updateField}>
                <option value="">Select course</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
              </select>
              {errors.courseId && <small className="field-error">{errors.courseId}</small>}
            </label>
            <label>
              Teacher
              <select name="teacherId" value={form.teacherId} onChange={updateField}>
                <option value="">Unassigned</option>
                {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
              </select>
            </label>
            <label>
              Academic Year
              <select name="academicYear" value={form.academicYear} onChange={updateField}>
                <option value="">Select year</option>
                {[...new Set([form.academicYear, '2023-24', '2024-25', '2025-26', '2026-27', 'First Year', 'Second Year', 'Third Year', 'Fourth Year'].filter(Boolean))].map((year) => <option key={year}>{year}</option>)}
              </select>
            </label>
            <label>
              Enrollment Date
              <input name="enrollmentDate" type="date" value={form.enrollmentDate} onChange={updateField} />
            </label>
            <label>
              Student Status
              <select name="status" value={form.status} onChange={updateField}>
                <option>Active</option>
                <option>Inactive</option>
                <option>Graduated</option>
                <option>On Hold</option>
                {!['Active', 'Inactive', 'Graduated', 'On Hold'].includes(form.status) && <option>{form.status}</option>}
              </select>
            </label>
            <label>
              Performance / Marks *
              <input name="performance" type="number" min="0" max="100" value={form.performance} onChange={updateField} placeholder="0-100" />
              {errors.performance && <small className="field-error">{errors.performance}</small>}
            </label>
            <label>
              Attendance (%)
              <input name="attendance" type="number" min="0" max="100" value={form.attendance} onChange={updateField} placeholder="0-100" />
              {errors.attendance && <small className="field-error">{errors.attendance}</small>}
            </label>
            <label>
              Fees Paid (INR)
              <input name="feesPaid" type="number" min="0" value={form.feesPaid} onChange={updateField} placeholder="0" />
              {errors.feesPaid && <small className="field-error">{errors.feesPaid}</small>}
            </label>
            <label>
              Fees Due (INR)
              <input name="feesDue" type="number" min="0" value={form.feesDue} onChange={updateField} placeholder="0" />
              {errors.feesDue && <small className="field-error">{errors.feesDue}</small>}
            </label>
            <label>
              Enrollment Notes
              <input name="notes" value={form.notes} onChange={updateField} />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="text-button" onClick={handleReset}>Reset</button>
            <div className="modal-action-group">
              <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
              <button type="submit" className="primary-button">{student ? 'Save Changes' : 'Add Student'}</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}

export default StudentForm;