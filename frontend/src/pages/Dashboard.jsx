import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { contactService } from "../services/contactService";
import { leadService } from "../services/leadService";

const STAGES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "LOST"];
const STAGE_LABELS = { NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified", WON: "Won", LOST: "Lost" };

export default function Dashboard() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [contactData, leadData] = await Promise.all([
      contactService.getAll(),
      leadService.getAll(),
    ]);
    setContacts(contactData);
    setLeads(leadData);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const stageCounts = useMemo(() => {
    const counts = Object.fromEntries(STAGES.map((s) => [s, 0]));
    leads.forEach((l) => { if (counts[l.status] !== undefined) counts[l.status]++; });
    return counts;
  }, [leads]);

  const openValue = useMemo(() => {
    return leads
      .filter((l) => l.status !== "WON" && l.status !== "LOST")
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
  }, [leads]);

  const wonValue = useMemo(() => {
    return leads
      .filter((l) => l.status === "WON")
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
  }, [leads]);

  const maxCount = Math.max(1, ...STAGES.map((s) => stageCounts[s]));

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <header className="page-header">
          <div>
            <span className="page-eyebrow">01 / Dashboard</span>
            <h1>Welcome back, {user?.fullName?.split(" ")[0]}</h1>
          </div>
        </header>

        <section className="stat-row">
          <div className="stat-card">
            <span className="stat-label">Total contacts</span>
            <span className="stat-value">{contacts.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Open deals</span>
            <span className="stat-value">{leads.filter(l => l.status !== "WON" && l.status !== "LOST").length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Open pipeline value</span>
            <span className="stat-value">${openValue.toLocaleString()}</span>
          </div>
          <div className="stat-card accent">
            <span className="stat-label">Won value</span>
            <span className="stat-value">${wonValue.toLocaleString()}</span>
          </div>
        </section>

        <section className="ledger-panel">
          <h2>Pipeline ledger</h2>
          <p className="muted">Where every open deal currently sits, stage by stage.</p>

          {loading ? (
            <p className="muted">Loading pipeline…</p>
          ) : (
            <div className="ledger-track">
              {STAGES.map((stage) => (
                <div className="ledger-column" key={stage}>
                  <div className="ledger-bar-wrap">
                    <div
                      className={`ledger-bar stage-${stage.toLowerCase()}`}
                      style={{ height: `${(stageCounts[stage] / maxCount) * 100}%` }}
                    />
                  </div>
                  <span className="ledger-count">{stageCounts[stage]}</span>
                  <span className="ledger-label">{STAGE_LABELS[stage]}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
