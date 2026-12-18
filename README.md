# StudentHub

StudentHub is a responsive React.js student registration and management dashboard. It ships with a CSV demonstration dataset containing 1,200 students, 48 teachers, 24 courses, and 1,200 enrollment records. Student records are normalized and related to teachers and courses by ID.

## Features

- Add, edit, view, and delete student records
- Required-field, format, range, and duplicate ID/email validation
- Paginated and sortable student table, with search and course/status filters
- Searchable teacher directory with view, edit, and delete actions
- Searchable, department-filtered course directory with enrollment counts
- Dynamic dashboard statistics for students, teachers, courses, attendance, performance, and outstanding fees
- Search by name, Student ID, email, or course
- Monthly enrollment analytics for this year, the previous year, and all time
- Daily enrollment calendar
- CSV upload and confirmed reload of the original demo dataset
- Browser localStorage persistence across four normalized collections
- Responsive desktop, tablet, and mobile layouts

## Technology Stack

- React.js
- Vite
- JavaScript (JSX)
- CSS3
- Browser localStorage
- CSV parsing in the browser (no external CSV service)

## Installation

From the project directory:

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Vite will print the local development URL in the terminal.

## Project Folder Structure

```text
student_management/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AnalyticsChart.jsx
│   │   ├── CalendarView.jsx
│   │   ├── DataManager.jsx
│   │   ├── DirectoryManager.jsx
│   │   ├── Header.jsx
│   │   ├── SearchBar.jsx
│   │   ├── SideBar.jsx
│   │   ├── StatCard.jsx
│   │   ├── Stats.jsx
│   │   ├── StudentForm.jsx
│   │   ├── StudentTable.jsx
│   │   └── TeacherForm.jsx
│   ├── data/
│   │   ├── studenthubData.js
│   │   └── studenthub_seed_data_1200.csv
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Data Storage

The first visit loads and validates the bundled demo CSV if this browser has no existing StudentHub collections. Later visits load the saved data without reimporting or overwriting user changes. The Dataset & Settings section can import another CSV or reload the original dataset; both replace current data only after confirmation.

The app stores normalized collections in these localStorage keys:

- `studenthub_students`
- `studenthub_teachers`
- `studenthub_courses`
- `studenthub_enrollments`

All data stays in the current browser and is not sent to a server. Clearing browser storage removes the saved records; the original bundled demo data will load again on the next visit.

## Screenshots

Screenshots can be added here after running the application locally.

## Future Improvements

- Backend API, authentication, and role-based access
- CSV/PDF export
