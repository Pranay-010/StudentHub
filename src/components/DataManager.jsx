function DataManager({ counts, source, disabled, onSelectFile, onReloadDemo }) {
  return (
    <section className="students-section settings-section" id="settings">
      <div className="section-heading">
        <div>
          <h2>Dataset & Settings</h2>
          <p>Manage the local demonstration dataset and browser-stored records.</p>
        </div>
      </div>
      <div className="dataset-summary">
        <div><span>Students</span><strong>{counts.students.toLocaleString()}</strong></div>
        <div><span>Teachers</span><strong>{counts.teachers.toLocaleString()}</strong></div>
        <div><span>Courses</span><strong>{counts.courses.toLocaleString()}</strong></div>
        <div><span>Enrollments</span><strong>{counts.enrollments.toLocaleString()}</strong></div>
      </div>
      <p className="dataset-source">Current data: {source}</p>
      <div className="dataset-actions">
        <label className="outline-button file-upload-button">
          Import CSV
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={disabled}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onSelectFile(file);
              event.target.value = '';
            }}
          />
        </label>
        <button type="button" className="primary-button" disabled={disabled} onClick={onReloadDemo}>Reload Original Demo Dataset</button>
      </div>
      <p className="settings-note">
        Imports replace all four local collections only after confirmation. Changes stay in this browser using localStorage; they are not sent to a server.
      </p>
    </section>
  );
}

export default DataManager;
