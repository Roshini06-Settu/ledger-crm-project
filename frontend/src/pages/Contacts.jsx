import React, { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import ContactForm from "../components/ContactForm";
import { contactService } from "../services/contactService";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const data = await contactService.getAll(q);
      setContacts(data);
    } catch {
      setError("Could not load contacts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  const handleCreate = () => { setEditing(null); setShowForm(true); };
  const handleEdit = (contact) => { setEditing(contact); setShowForm(true); };

  const handleSubmit = async (form) => {
    try {
      if (editing) {
        await contactService.update(editing.id, form);
      } else {
        await contactService.create(form);
      }
      setShowForm(false);
      load(search);
    } catch {
      setError("Could not save contact.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this contact? This can't be undone.")) return;
    await contactService.remove(id);
    load(search);
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <header className="page-header">
          <div>
            <span className="page-eyebrow">02 / Contacts</span>
            <h1>People you're working with</h1>
          </div>
          <button className="btn-primary" onClick={handleCreate}>+ New contact</button>
        </header>

        <form className="search-bar" onSubmit={handleSearch}>
          <input
            placeholder="Search by name or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-ghost">Search</button>
        </form>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <p className="muted">Loading contacts…</p>
        ) : contacts.length === 0 ? (
          <div className="empty-state">
            <p>No contacts yet. Add the first person you're tracking.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Owner</th><th></th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td className="cell-strong">{c.name}</td>
                  <td>{c.company || "—"}</td>
                  <td>{c.email || "—"}</td>
                  <td>{c.phone || "—"}</td>
                  <td className="cell-mono">{c.ownerName || "—"}</td>
                  <td className="cell-actions">
                    <button className="link-btn" onClick={() => handleEdit(c)}>Edit</button>
                    <button className="link-btn danger" onClick={() => handleDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>

      {showForm && (
        <ContactForm
          initialData={editing}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
