import React, { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import LeadForm from "../components/LeadForm";
import { leadService } from "../services/leadService";
import { contactService } from "../services/contactService";

const STAGE_LABELS = { NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified", WON: "Won", LOST: "Lost" };

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [leadData, contactData] = await Promise.all([
        leadService.getAll(),
        contactService.getAll(),
      ]);
      setLeads(leadData);
      setContacts(contactData);
    } catch {
      setError("Could not load leads.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = () => { setEditing(null); setShowForm(true); };
  const handleEdit = (lead) => { setEditing(lead); setShowForm(true); };

  const handleSubmit = async (form) => {
    try {
      if (editing) {
        await leadService.update(editing.id, form);
      } else {
        await leadService.create(form);
      }
      setShowForm(false);
      load();
    } catch {
      setError("Could not save lead.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lead? This can't be undone.")) return;
    await leadService.remove(id);
    load();
  };

  const formatCurrency = (value) =>
    value == null ? "—" : `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <header className="page-header">
          <div>
            <span className="page-eyebrow">03 / Leads</span>
            <h1>Deals in motion</h1>
          </div>
          <button className="btn-primary" onClick={handleCreate}>+ New lead</button>
        </header>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <p className="muted">Loading leads…</p>
        ) : leads.length === 0 ? (
          <div className="empty-state">
            <p>No leads yet. Log the first deal you're chasing.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Deal</th><th>Contact</th><th>Stage</th><th>Value</th><th>Source</th><th></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="cell-strong">{l.title}</td>
                  <td>{l.contactName || "—"}</td>
                  <td><span className={`stage-pill stage-${l.status?.toLowerCase()}`}>{STAGE_LABELS[l.status] || l.status}</span></td>
                  <td className="cell-mono">{formatCurrency(l.estimatedValue)}</td>
                  <td>{l.source || "—"}</td>
                  <td className="cell-actions">
                    <button className="link-btn" onClick={() => handleEdit(l)}>Edit</button>
                    <button className="link-btn danger" onClick={() => handleDelete(l.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>

      {showForm && (
        <LeadForm
          initialData={editing}
          contacts={contacts}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
