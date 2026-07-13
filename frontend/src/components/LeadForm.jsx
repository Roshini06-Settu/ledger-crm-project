import React, { useState, useEffect } from "react";

const empty = { title: "", contactId: "", source: "", estimatedValue: "", status: "NEW" };

export default function LeadForm({ initialData, contacts, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    setForm(initialData ? { ...empty, ...initialData } : empty);
  }, [initialData]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, contactId: Number(form.contactId), estimatedValue: form.estimatedValue ? Number(form.estimatedValue) : null });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2>{initialData ? "Edit lead" : "New lead"}</h2>
        <form onSubmit={handleSubmit}>
          <label>Deal title</label>
          <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Annual license renewal" />

          <label>Contact</label>
          <select name="contactId" value={form.contactId} onChange={handleChange} required>
            <option value="" disabled>Select a contact…</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.company ? ` — ${c.company}` : ""}</option>
            ))}
          </select>

          <div className="form-row">
            <div>
              <label>Source</label>
              <input name="source" value={form.source || ""} onChange={handleChange} placeholder="Referral, Website…" />
            </div>
            <div>
              <label>Estimated value ($)</label>
              <input name="estimatedValue" type="number" min="0" step="0.01" value={form.estimatedValue || ""} onChange={handleChange} placeholder="0.00" />
            </div>
          </div>

          <label>Stage</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="WON">Won</option>
            <option value="LOST">Lost</option>
          </select>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn-primary">{initialData ? "Save changes" : "Add lead"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
