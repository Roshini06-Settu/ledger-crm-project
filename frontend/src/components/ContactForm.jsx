import React, { useState, useEffect } from "react";

const empty = { name: "", email: "", phone: "", company: "", jobTitle: "", notes: "" };

export default function ContactForm({ initialData, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    setForm(initialData ? { ...empty, ...initialData } : empty);
  }, [initialData]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2>{initialData ? "Edit contact" : "New contact"}</h2>
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input name="name" value={form.name} onChange={handleChange} required placeholder="Full name" />

          <div className="form-row">
            <div>
              <label>Email</label>
              <input name="email" type="email" value={form.email || ""} onChange={handleChange} placeholder="name@company.com" />
            </div>
            <div>
              <label>Phone</label>
              <input name="phone" value={form.phone || ""} onChange={handleChange} placeholder="+1 555 000 0000" />
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Company</label>
              <input name="company" value={form.company || ""} onChange={handleChange} placeholder="Acme Inc." />
            </div>
            <div>
              <label>Job title</label>
              <input name="jobTitle" value={form.jobTitle || ""} onChange={handleChange} placeholder="Operations Lead" />
            </div>
          </div>

          <label>Notes</label>
          <textarea name="notes" value={form.notes || ""} onChange={handleChange} rows={3} placeholder="Anything worth remembering about this contact…" />

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn-primary">{initialData ? "Save changes" : "Add contact"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
