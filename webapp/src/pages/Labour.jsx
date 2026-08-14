import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { EMPTY_CREW, EMPTY_EMPLOYEE } from '../lib/intelData';

import { useAuth } from '../contexts/AuthContext';

export default function Labour() {
  const { companyId } = useAuth();
  const [activeTab, setActiveTab] = useState('crews');
  
  const [crews, setCrews] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editor states
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [crewFormData, setCrewFormData] = useState(EMPTY_CREW);
  const [empFormData, setEmpFormData] = useState(EMPTY_EMPLOYEE);

  useEffect(() => {
    async function fetchData() {
      try {
        const docRef = doc(db, 'companies', companyId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.company_crews) setCrews(data.company_crews);
          if (data.company_employees) setEmployees(data.company_employees);
        }
      } catch (err) {
        console.error('Failed to fetch labour data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSaveData = async (updatedCrews, updatedEmployees) => {
    setSaving(true);
    try {
      const docRef = doc(db, 'companies', companyId);
      const updates = {};
      if (updatedCrews) updates.company_crews = updatedCrews;
      if (updatedEmployees) updates.company_employees = updatedEmployees;
      
      await setDoc(docRef, updates, { merge: true });
      
      if (updatedCrews) setCrews(updatedCrews);
      if (updatedEmployees) setEmployees(updatedEmployees);
      
      setShowEditor(false);
      setEditingId(null);
    } catch (err) {
      console.error('Error saving labour data', err);
    } finally {
      setSaving(false);
    }
  };

  // ── CREWS ────────────────────────────────────────────────────────
  const handleEditCrew = (c) => {
    setCrewFormData(c);
    setEditingId(c.id);
    setShowEditor(true);
  };
  const handleDeleteCrew = (id) => {
    if (!window.confirm("Remove this crew?")) return;
    const updatedList = crews.filter(c => c.id !== id);
    handleSaveData(updatedList, null);
  };
  const handleSaveCrewForm = (e) => {
    e.preventDefault();
    let updatedList;
    if (editingId) {
      updatedList = crews.map(c => c.id === editingId ? crewFormData : c);
    } else {
      updatedList = [...crews, { ...crewFormData, id: Date.now().toString() }];
    }
    handleSaveData(updatedList, null);
  };

  // ── EMPLOYEES ────────────────────────────────────────────────────
  const handleEditEmp = (emp) => {
    setEmpFormData(emp);
    setEditingId(emp.id);
    setShowEditor(true);
  };
  const handleDeleteEmp = (id) => {
    if (!window.confirm("Remove this employee?")) return;
    const updatedList = employees.filter(e => e.id !== id);
    handleSaveData(null, updatedList);
  };
  const handleSaveEmpForm = (e) => {
    e.preventDefault();
    let updatedList;
    if (editingId) {
      updatedList = employees.map(emp => emp.id === editingId ? empFormData : emp);
    } else {
      // Assign a random color for avatar if new
      const colors = ['#1E6B3C', '#1A3A5C', '#6D4C9F', '#C9842C', '#DC2626'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      updatedList = [...employees, { ...empFormData, id: Date.now().toString(), color }];
    }
    handleSaveData(null, updatedList);
  };
  const updateEmpCert = (certName, val) => {
    setEmpFormData(prev => ({ ...prev, certs: { ...prev.certs, [certName]: val } }));
  };
  
  // Helpers
  const getCrewName = (crewId) => {
    const c = crews.find(c => c.id === crewId);
    return c ? c.name : 'Unassigned';
  };
  const initials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').substring(0,2).toUpperCase();
  };

  // Stats
  const totalLabourDay = crews.reduce((sum, c) => sum + (Number(c.dailyRate) || 0) * (Number(c.workersCount) || 0), 0);
  const totalLabourMonth = totalLabourDay * 22;
  const activeWorkers = crews.reduce((sum, c) => sum + (Number(c.workersCount) || 0), 0) + employees.filter(e => !e.crewId).length;
  const risks = crews.filter(c => c.status === 'Below target').length;

  if (loading) {
    return <div className="page active"><div className="ph"><h1>Loading Labour Intel...</h1></div></div>;
  }

  return (
    <div className="page active" id="page-labour">
      <div className="ph">
        <h1>Labour Intelligence</h1>
        <p>Track crews, individuals, productivity, and labour cost — turn site output into better estimates</p>
      </div>
      
      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="stat acc"><div className="stat-l">Total labour (month)</div><div className="stat-v">R{totalLabourMonth.toLocaleString()}</div><div className="stat-s">Across all crews</div></div>
        <div className="stat"><div className="stat-l">Active workers</div><div className="stat-v">{activeWorkers}</div><div className="stat-s">{crews.length} crews deployed</div></div>
        <div className="stat"><div className="stat-l">Individuals</div><div className="stat-v">{employees.length}</div><div className="stat-s">Total roster</div></div>
        <div className="stat"><div className="stat-l">Productivity risk</div><div className="stat-v" style={{color: risks > 0 ? '#D97706' : 'var(--green)'}}>{risks}</div><div className="stat-s">Crews below target</div></div>
      </div>

      <div className="tab-bar" style={{ marginBottom: '1rem' }}>
        <button className={`tab-btn ${activeTab === 'crews' ? 'active' : ''}`} onClick={() => {setActiveTab('crews'); setShowEditor(false);}}>
          <i className="ti ti-users-group"></i> Crew Tracker
        </button>
        <button className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`} onClick={() => {setActiveTab('employees'); setShowEditor(false);}}>
          <i className="ti ti-id"></i> Employee Roster
        </button>
      </div>

      {/* ── CREW TRACKER TAB ────────────────────────────────────── */}
      {activeTab === 'crews' && (
        <>
          {showEditor && (
            <div className="card" style={{ border: '1px solid var(--navy)', background: 'var(--offwhite)' }}>
              <div className="ct">
                <i className="ti ti-edit"></i> {editingId ? 'Edit Crew' : 'Add New Crew'}
              </div>
              <form onSubmit={handleSaveCrewForm} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="fg">
                  <label className="fl">Crew / Category Name</label>
                  <input required className="fi" value={crewFormData.name} onChange={e => setCrewFormData({...crewFormData, name: e.target.value})} placeholder="e.g. Bricklaying Gang" />
                </div>
                <div className="fg">
                  <label className="fl">Workers Count</label>
                  <input type="number" className="fi" value={crewFormData.workersCount} onChange={e => setCrewFormData({...crewFormData, workersCount: e.target.value})} placeholder="e.g. 6" />
                </div>
                <div className="fg">
                  <label className="fl">Daily Rate (R per worker)</label>
                  <input type="number" className="fi" value={crewFormData.dailyRate} onChange={e => setCrewFormData({...crewFormData, dailyRate: e.target.value})} placeholder="e.g. 750" />
                </div>
                <div className="fg">
                  <label className="fl">Project Assigned</label>
                  <input className="fi" value={crewFormData.projectAssigned} onChange={e => setCrewFormData({...crewFormData, projectAssigned: e.target.value})} placeholder="e.g. DPW Maintenance" />
                </div>
                <div className="fg">
                  <label className="fl">Productivity Target</label>
                  <input className="fi" value={crewFormData.productivityTarget} onChange={e => setCrewFormData({...crewFormData, productivityTarget: e.target.value})} placeholder="e.g. 120m/day" />
                </div>
                <div className="fg">
                  <label className="fl">Productivity Actual</label>
                  <input className="fi" value={crewFormData.productivityActual} onChange={e => setCrewFormData({...crewFormData, productivityActual: e.target.value})} placeholder="e.g. 80m/day" />
                </div>
                <div className="fg">
                  <label className="fl">Attendance (%)</label>
                  <input type="number" min="0" max="100" className="fi" value={crewFormData.attendance} onChange={e => setCrewFormData({...crewFormData, attendance: e.target.value})} placeholder="e.g. 95" />
                </div>
                <div className="fg">
                  <label className="fl">Status</label>
                  <select className="fi" value={crewFormData.status} onChange={e => setCrewFormData({...crewFormData, status: e.target.value})}>
                    <option value="On target">On target</option>
                    <option value="Below target">Below target</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowEditor(false)}>Cancel</button>
                  <button type="submit" className="btn btn-green" disabled={saving}>
                    <i className="ti ti-device-floppy"></i> {saving ? 'Saving...' : 'Save Crew'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card">
            <div className="ct">
              <i className="ti ti-users-group"></i> Active Crews
              {!showEditor && (
                <button className="btn btn-outline" style={{marginLeft: 'auto', fontSize: '10px', padding: '3px 8px'}} onClick={() => {
                  setCrewFormData(EMPTY_CREW);
                  setEditingId(null);
                  setShowEditor(true);
                }}>
                  <i className="ti ti-plus"></i> Add Crew
                </button>
              )}
            </div>
            <div style={{overflowX: 'auto'}}>
              <table className="rt" style={{minWidth: '850px'}}>
                <thead>
                  <tr><th>Crew / category</th><th>Workers</th><th>Daily rate</th><th>Target</th><th>Actual</th><th>Project</th><th>Attendance</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {crews.length === 0 ? (
                    <tr><td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--ink4)' }}>No crews added yet. Click 'Add Crew' to start.</td></tr>
                  ) : crews.map(c => (
                    <tr key={c.id}>
                      <td style={{fontWeight: 600}}>{c.name}</td>
                      <td>{c.workersCount}</td>
                      <td>R{c.dailyRate}</td>
                      <td>{c.productivityTarget}</td>
                      <td style={{ color: c.status === 'Below target' ? '#D97706' : 'inherit', fontWeight: c.status === 'Below target' ? 700 : 'normal' }}>
                        {c.productivityActual}
                      </td>
                      <td>{c.projectAssigned}</td>
                      <td><span className={`badge ${Number(c.attendance) >= 90 ? 'bg' : 'ba'}`}>{c.attendance}%</span></td>
                      <td><span className={`badge ${c.status === 'On target' ? 'bg' : 'ba'}`}>{c.status}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button className="btn btn-outline" style={{ padding: '2px 6px', fontSize: '10px' }} onClick={() => handleEditCrew(c)}><i className="ti ti-edit"></i></button>
                          <button className="btn btn-outline" style={{ padding: '2px 6px', fontSize: '10px', color: '#EF4444', borderColor: '#FCA5A5' }} onClick={() => handleDeleteCrew(c.id)}><i className="ti ti-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ── EMPLOYEE ROSTER TAB ──────────────────────────────────── */}
      {activeTab === 'employees' && (
        <>
          {showEditor && (
            <div className="card" style={{ border: '1px solid var(--navy)', background: 'var(--offwhite)' }}>
              <div className="ct">
                <i className="ti ti-edit"></i> {editingId ? 'Edit Employee' : 'Add New Employee'}
              </div>
              <form onSubmit={handleSaveEmpForm} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="fg">
                  <label className="fl">Full Name</label>
                  <input required className="fi" value={empFormData.name} onChange={e => setEmpFormData({...empFormData, name: e.target.value})} placeholder="e.g. John Doe" />
                </div>
                <div className="fg">
                  <label className="fl">Role / Job Title</label>
                  <input className="fi" value={empFormData.role} onChange={e => setEmpFormData({...empFormData, role: e.target.value})} placeholder="e.g. Site Supervisor" />
                </div>
                <div className="fg" style={{ gridColumn: '1 / -1' }}>
                  <label className="fl">Assigned Crew (Optional)</label>
                  <select className="fi" value={empFormData.crewId} onChange={e => setEmpFormData({...empFormData, crewId: e.target.value})}>
                    <option value="">-- No Crew (Individual / Supervisor) --</option>
                    {crews.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <div className="fl" style={{ marginBottom: '0.5rem' }}>Compliance & Certificate Expiry Dates</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                    {Object.keys(EMPTY_EMPLOYEE.certs).map(c => (
                      <div key={c}>
                        <label style={{ fontSize: '10px', color: 'var(--ink3)' }}>{c}</label>
                        <input type="date" className="fi" value={empFormData.certs[c] || ''} onChange={e => updateEmpCert(c, e.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowEditor(false)}>Cancel</button>
                  <button type="submit" className="btn btn-green" disabled={saving}>
                    <i className="ti ti-device-floppy"></i> {saving ? 'Saving...' : 'Save Employee'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card">
            <div className="ct">
              <i className="ti ti-id"></i> Employee Roster
              {!showEditor && (
                <button className="btn btn-outline" style={{marginLeft: 'auto', fontSize: '10px', padding: '3px 8px'}} onClick={() => {
                  setEmpFormData(EMPTY_EMPLOYEE);
                  setEditingId(null);
                  setShowEditor(true);
                }}>
                  <i className="ti ti-plus"></i> Add Employee
                </button>
              )}
            </div>
            <div>
              {employees.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--ink4)' }}>No employees added yet. Click 'Add Employee' to start building your roster.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {employees.map(emp => (
                    <div key={emp.id} className="pp-row" style={{ alignItems: 'center' }}>
                      <div className="pp-avatar" style={{ background: emp.color || '#1A3A5C' }}>{initials(emp.name)}</div>
                      <div style={{ flex: 1 }}>
                        <div className="pp-nm">{emp.name} <span style={{ fontSize: '10px', color: 'var(--ink3)', fontWeight: 'normal' }}>— {getCrewName(emp.crewId)}</span></div>
                        <div className="pp-role">{emp.role}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button className="btn btn-outline" style={{ padding: '2px 6px', fontSize: '10px' }} onClick={() => handleEditEmp(emp)}><i className="ti ti-edit"></i> Edit</button>
                        <button className="btn btn-outline" style={{ padding: '2px 6px', fontSize: '10px', color: '#EF4444', borderColor: '#FCA5A5' }} onClick={() => handleDeleteEmp(emp.id)}><i className="ti ti-trash"></i></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

    </div>
  );
}
