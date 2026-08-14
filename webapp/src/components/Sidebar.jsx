import React from 'react';
import { NavLink } from 'react-router-dom';

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };
  return (
    <aside className="sidebar">
      {/* Hiding AI Operating System items as requested
      <div className="sb-section">
        <span className="sb-label">AI Operating System</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/">
          <i className="ti ti-layout-dashboard"></i> Command Centre
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/executive">
          <i className="ti ti-chart-arcs"></i> Executive Intelligence <span className="sb-badge" style={{background: 'var(--green)', color: 'white'}}>CEO</span>
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/projects">
          <i className="ti ti-building-skyscraper"></i> Project Command
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/predict">
          <i className="ti ti-crystal-ball"></i> Predictive Intelligence
        </NavLink>
      </div>
      <div className="sb-divider"></div>
      */}
      <div className="sb-section">
        <span className="sb-label">Win Work</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/alerts">
          <i className="ti ti-bell-ringing"></i> Tender Alerts
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/tender">
          <i className="ti ti-file-search"></i> Tenders
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/compliance">
          <i className="ti ti-shield-check"></i> AI Compliance Officer
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/bid">
          <i className="ti ti-target"></i> Bid Intelligence
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/procurement">
          <i className="ti ti-shopping-cart"></i> Procurement Intelligence
        </NavLink>
      </div>
      <div className="sb-divider"></div>
      <div className="sb-section">
        <span className="sb-label">Deliver Work</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/estimating">
          <i className="ti ti-calculator"></i> Estimating & QS
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/methods">
          <i className="ti ti-file-stack"></i> Method Intelligence <span className="sb-badge" style={{background: 'var(--green)', color: 'white'}}>NEW</span>
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/boq">
          <i className="ti ti-table-import"></i> BOQ Conversion <span className="sb-badge" style={{background: 'var(--green)', color: 'white'}}>NEW</span>
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/contract">
          <i className="ti ti-file-description"></i> Contract Intelligence
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/pipeline">
          <i className="ti ti-layout-kanban"></i> Project Pipeline
        </NavLink>
      </div>
      <div className="sb-divider"></div>
      <div className="sb-section">
        <span className="sb-label">Protect Profit</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/financial">
          <i className="ti ti-coin"></i> Financial Intelligence
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/claims">
          <i className="ti ti-scale"></i> Claims Intelligence
        </NavLink>
      </div>
      <div className="sb-divider"></div>
      <div className="sb-section">
        <span className="sb-label">Grow Business</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/knowledge">
          <i className="ti ti-brain"></i> Knowledge Engine
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/rates">
          <i className="ti ti-chart-bar"></i> Market Intelligence
        </NavLink>
      </div>
      <div className="sb-divider"></div>
      <div className="sb-section">
        <span className="sb-label">Company Info</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/profile">
          <i className="ti ti-building"></i> Company Profile
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/equipment">
          <i className="ti ti-backhoe"></i> Equipment Intelligence
        </NavLink>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/labour">
          <i className="ti ti-users-group"></i> Labour Intelligence
        </NavLink>
      </div>
      <div className="sb-divider"></div>
      <div className="sb-section">
        <span className="sb-label">Account</span>
        <NavLink className={({isActive}) => `sb-item ${isActive ? 'active' : ''}`} to="/settings">
          <i className="ti ti-settings"></i> Settings
        </NavLink>
        <a href="#" className="sb-item" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
          <i className="ti ti-logout"></i> Sign Out
        </a>
      </div>

      <div className="sb-footer">
        <img src="data:image/png;base64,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" alt="JERNUAMBO FSG" className="sb-flogo" />
        <div className="sb-fname">JERNUAMBO <span>FSG</span></div>
        <div className="sb-ftag">RESTORING PRIDE.<br/>BUILDING LEGACIES.<br/>CHANGING LIVES.</div>
        <div className="sb-fmeta">Reg. 2026/278108/07 · 100% Black-Owned<br/>CIDB Registered · CSD Registered<br/>info@jernuambofsg.co.za</div>
      </div>
    </aside>
  );
}
