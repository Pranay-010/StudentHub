export const STORAGE_KEYS = {
  students: 'studenthub_students',
  teachers: 'studenthub_teachers',
  courses: 'studenthub_courses',
  enrollments: 'studenthub_enrollments',
};

const REQUIRED_COLUMNS = [
  'record_type',
  'student_id',
  'student_name',
  'student_email',
  'course_id',
  'course_name',
  'teacher_id',
  'teacher_name',
  'enrollment_date',
];

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let closedQuote = false;
  const csv = text.replace(/^\uFEFF/, '');

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];

    if (inQuotes) {
      if (character === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        inQuotes = false;
        closedQuote = true;
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"' && field === '' && !closedQuote) {
      inQuotes = true;
    } else if (character === '"') {
      throw new Error(`Unexpected quote in an unquoted CSV field at position ${index + 1}.`);
    } else if (character === ',' || character === '\n' || character === '\r') {
      row.push(field);
      field = '';
      closedQuote = false;
      if (character !== ',') {
        if (character === '\r' && csv[index + 1] === '\n') index += 1;
        if (row.some((value) => value !== '') || row.length > 1) rows.push(row);
        row = [];
      }
    } else if (closedQuote && character.trim() !== '') {
      throw new Error(`Unexpected character after a quoted CSV field at position ${index + 1}.`);
    } else {
      field += character;
    }
  }

  if (inQuotes) throw new Error('The CSV has an unclosed quoted field.');
  row.push(field);
  if (row.some((value) => value !== '') || row.length > 1) rows.push(row);
  return rows;
}

function requiredNumber(value, column, rowNumber) {
  const number = Number(value);
  if (value === '' || !Number.isFinite(number)) {
    throw new Error(`Invalid number in "${column}" on CSV row ${rowNumber}.`);
  }
  return number;
}

function requiredValue(value, column, rowNumber) {
  if (!value?.trim()) throw new Error(`Missing "${column}" on CSV row ${rowNumber}.`);
  return value.trim();
}

function sameRecord(first, next, fields, label) {
  if (fields.some((field) => first[field] !== next[field])) {
    throw new Error(`Conflicting ${label} data was found for ID "${first.id}".`);
  }
}

export function parseStudenthubCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) throw new Error('The CSV does not contain any student records.');

  const headers = rows[0].map((header) => header.trim().toLowerCase());
  const duplicateHeaders = headers.filter((header, index) => headers.indexOf(header) !== index);
  if (duplicateHeaders.length) throw new Error(`Duplicate CSV column: "${duplicateHeaders[0]}".`);

  const missingColumns = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));
  if (missingColumns.length) {
    throw new Error(`The CSV is missing required columns: ${missingColumns.join(', ')}.`);
  }

  const students = [];
  const teachersById = new Map();
  const coursesById = new Map();
  const enrollments = [];
  const studentIds = new Set();
  const emails = new Set();

  rows.slice(1).forEach((values, index) => {
    const rowNumber = index + 2;
    if (values.length !== headers.length) {
      throw new Error(`CSV row ${rowNumber} has ${values.length} fields; expected ${headers.length}.`);
    }

    const row = Object.fromEntries(headers.map((header, column) => [header, values[column].trim()]));
    if (row.record_type !== 'student_enrollment') {
      throw new Error(`Unexpected record type on CSV row ${rowNumber}.`);
    }

    const studentId = requiredValue(row.student_id, 'student_id', rowNumber);
    const email = requiredValue(row.student_email, 'student_email', rowNumber).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`Invalid student_email on CSV row ${rowNumber}.`);
    }
    if (studentIds.has(studentId)) throw new Error(`Duplicate student ID "${studentId}" in the CSV.`);
    if (emails.has(email)) throw new Error(`Duplicate student email "${email}" in the CSV.`);
    studentIds.add(studentId);
    emails.add(email);

    const courseId = requiredValue(row.course_id, 'course_id', rowNumber);
    const teacherId = requiredValue(row.teacher_id, 'teacher_id', rowNumber);
    const student = {
      id: studentId,
      studentId,
      name: requiredValue(row.student_name, 'student_name', rowNumber),
      email,
      phone: row.student_phone,
      gender: row.gender,
      dateOfBirth: row.date_of_birth,
      guardianName: row.guardian_name,
      guardianPhone: row.guardian_phone,
      address: row.address_line,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      emergencyContactName: row.emergency_contact_name,
      emergencyContactPhone: row.emergency_contact_phone,
    };
    const course = {
      id: courseId,
      name: requiredValue(row.course_name, 'course_name', rowNumber),
      department: row.department,
      durationYears: requiredNumber(row.course_duration_years, 'course_duration_years', rowNumber),
      fee: requiredNumber(row.course_fee_inr, 'course_fee_inr', rowNumber),
    };
    const teacher = {
      id: teacherId,
      name: requiredValue(row.teacher_name, 'teacher_name', rowNumber),
      email: row.teacher_email,
      phone: row.teacher_phone,
      department: row.teacher_department,
      specialization: row.teacher_specialization,
      experience: requiredNumber(row.teacher_experience_years, 'teacher_experience_years', rowNumber),
      status: row.teacher_status,
      city: row.teacher_city,
      state: row.teacher_state,
    };

    const existingCourse = coursesById.get(courseId);
    if (existingCourse) sameRecord(existingCourse, course, ['name', 'department', 'durationYears', 'fee'], 'course');
    else coursesById.set(courseId, course);

    const existingTeacher = teachersById.get(teacherId);
    if (existingTeacher) {
      sameRecord(
        existingTeacher,
        teacher,
        ['name', 'email', 'phone', 'department', 'specialization', 'experience', 'status', 'city', 'state'],
        'teacher',
      );
    } else {
      teachersById.set(teacherId, teacher);
    }

    const enrollmentDate = requiredValue(row.enrollment_date, 'enrollment_date', rowNumber);
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(enrollmentDate);
    const normalizedDate = dateParts
      ? new Date(Date.UTC(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3])))
        .toISOString()
        .slice(0, 10)
      : '';
    if (normalizedDate !== enrollmentDate) {
      throw new Error(`Invalid enrollment_date on CSV row ${rowNumber}.`);
    }
    const attendance = requiredNumber(row.attendance_percentage, 'attendance_percentage', rowNumber);
    const performance = requiredNumber(row.performance_percentage, 'performance_percentage', rowNumber);
    const feesPaid = requiredNumber(row.fees_paid_inr, 'fees_paid_inr', rowNumber);
    const feesDue = requiredNumber(row.fees_due_inr, 'fees_due_inr', rowNumber);
    if (attendance < 0 || attendance > 100) {
      throw new Error(`Invalid attendance_percentage on CSV row ${rowNumber}.`);
    }
    if (performance < 0 || performance > 100) {
      throw new Error(`Invalid performance_percentage on CSV row ${rowNumber}.`);
    }
    if (feesPaid < 0 || feesDue < 0) {
      throw new Error(`Fee amounts cannot be negative on CSV row ${rowNumber}.`);
    }
    enrollments.push({
      id: `ENR-${studentId}`,
      studentId,
      courseId,
      teacherId,
      enrollmentDate,
      academicYear: row.academic_year,
      semester: row.semester,
      status: row.student_status,
      attendance,
      performance,
      feesPaid,
      feesDue,
      notes: row.notes,
    });
    students.push(student);
  });

  if (enrollments.some((record) => !studentIds.has(record.studentId)
      || !coursesById.has(record.courseId)
      || !teachersById.has(record.teacherId))) {
    throw new Error('The CSV contains a student enrollment with an unresolved relationship.');
  }

  return {
    students,
    teachers: [...teachersById.values()],
    courses: [...coursesById.values()],
    enrollments,
  };
}

function readStoredArray(storage, key) {
  const value = storage.getItem(key);
  if (value === null) return null;
  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error(`Stored data for "${key}" is not a list.`);
  return parsed;
}

function migrateLegacyStudents(students) {
  const coursesByName = new Map();
  const enrollments = [];
  const normalizedStudents = students.map((student) => {
    const courseName = student.course || 'Other';
    const courseId = student.courseId || `LEGACY-${courseName}`;
    if (!coursesByName.has(courseId)) {
      coursesByName.set(courseId, {
        id: courseId,
        name: courseName,
        department: student.department || 'Unspecified',
        durationYears: 0,
        fee: 0,
      });
    }
    const id = student.studentId || student.id;
    enrollments.push({
      id: `ENR-${id}`,
      studentId: id,
      courseId,
      teacherId: student.teacherId || '',
      enrollmentDate: student.enrollmentDate || '',
      academicYear: student.academicYear || '',
      semester: student.semester || '',
      status: student.status || 'Active',
      attendance: Number(student.attendance) || 0,
      performance: Number(student.performance) || 0,
      feesPaid: Number(student.feesPaid) || 0,
      feesDue: Number(student.feesDue) || 0,
      notes: student.notes || '',
    });
    return {
      ...student,
      id,
      studentId: id,
      email: student.email || '',
      name: student.name || '',
      phone: student.phone || '',
    };
  });

  return { students: normalizedStudents, courses: [...coursesByName.values()], enrollments };
}

export function loadInitialCollections(seedCsv, storage = window.localStorage) {
  try {
    const stored = Object.fromEntries(
      Object.entries(STORAGE_KEYS).map(([name, key]) => [name, readStoredArray(storage, key)]),
    );
    const hasExistingStudents = Array.isArray(stored.students) && stored.students.length > 0;
    const hasRelatedData = ['teachers', 'courses', 'enrollments']
      .some((name) => Array.isArray(stored[name]) && stored[name].length > 0);

    if (hasExistingStudents) {
      const collections = { ...stored };
      if (!collections.enrollments?.length) {
        Object.assign(collections, migrateLegacyStudents(collections.students));
      }
      return {
        collections: {
          students: collections.students || [],
          teachers: collections.teachers || [],
          courses: collections.courses || [],
          enrollments: collections.enrollments || [],
        },
        source: 'saved',
      };
    }

    if (hasRelatedData) {
      return {
        collections: {
          students: stored.students || [],
          teachers: stored.teachers || [],
          courses: stored.courses || [],
          enrollments: stored.enrollments || [],
        },
        source: 'saved',
      };
    }

    if (seedCsv === null) {
      return {
        collections: { students: [], teachers: [], courses: [], enrollments: [] },
        source: 'seed-required',
      };
    }

    return { collections: parseStudenthubCsv(seedCsv), source: 'demo' };
  } catch (error) {
    return {
      collections: { students: [], teachers: [], courses: [], enrollments: [] },
      source: 'error',
      error: error instanceof Error ? error.message : 'Unable to load saved StudentHub data.',
    };
  }
}
