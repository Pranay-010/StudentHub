
function SearchBar({ filters, onChange, courses, statuses }) {

  function updateFilter(name, value) {
    onChange({ ...filters, [name]: value });
  }

  const hasFilters =
    filters.search !== '' || filters.courseId !== 'All' || filters.status !== 'All';

  return (
    <div className="search-filter-bar">
      <label className="search-control">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          value={filters.search}
          aria-label="Search students"
          placeholder="Search name, ID, email or course..."
          onChange={(event) => updateFilter('search', event.target.value)}
        />
      </label>

      <label className="filter-control">
        <span>Course</span>
        <select value={filters.courseId} onChange={(event) => updateFilter('courseId', event.target.value)}>
          <option value="All">All courses</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
        </select>
      </label>

      <label className="filter-control">
        <span>Status</span>
        <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
          <option value="All">All statuses</option>
          {statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>

      {hasFilters && (
        <button
          type="button"
          className="clear-filter-button"
          onClick={() => onChange({ search: '', courseId: 'All', status: 'All' })}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export default SearchBar;
