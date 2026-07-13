import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">§</span>
        <span className="brand-name">Ledger CRM</span>
      </div>

      <nav className="nav-links">
        <NavLink to="/dashboard" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
          <span className="nav-index">01</span> Dashboard
        </NavLink>
        <NavLink to="/contacts" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
          <span className="nav-index">02</span> Contacts
        </NavLink>
        <NavLink to="/leads" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
          <span className="nav-index">03</span> Leads
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{user?.fullName?.charAt(0)?.toUpperCase() || "?"}</div>
          <div className="user-meta">
            <div className="user-name">{user?.fullName}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Sign out</button>
      </div>
    </aside>
  );
}
