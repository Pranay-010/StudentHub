import { useState } from 'react';

function TeacherForm({ teacher, onSubmit, onClose }) {
  const [form, setForm] = useState({ ...teacher });

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSubmit({
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      experience: Number(form.experience) || 0,
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="teacher-form-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">Teacher record</p>
            <h2 id="teacher-form-title">Edit Teacher</h2>
          </div>
          <button type="button" className="icon-button" aria-label="Close form" onClick={onClose}>×</button>
        </div>
        <form className="student-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            {[
              ['name', 'Full Name', 'text'],
              ['email', 'Email', 'email'],
              ['phone', 'Phone', 'tel'],
              ['department', 'Department', 'text'],
              ['specialization', 'Specialization', 'text'],
              ['experience', 'Experience (years)', 'number'],
              ['city', 'City', 'text'],
              ['state', 'State', 'text'],
            ].map(([name, label, type]) => (
              <label key={name}>
                {label}
                <input name={name} type={type} min={type === 'number' ? '0' : undefined} value={form[name] ?? ''} onChange={updateField} required={name === 'name'} />
              </label>
            ))}
            <label>
              Status
              <select name="status" value={form.status || 'Active'} onChange={updateField}>
                {['Active', 'On Leave', 'Inactive'].map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save Changes</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TeacherForm;
