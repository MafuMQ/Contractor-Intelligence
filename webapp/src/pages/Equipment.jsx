import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { EMPTY_EQUIPMENT } from '../lib/intelData';

import { useAuth } from '../contexts/AuthContext';

export default function Equipment() {
  const { companyId } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Editor state
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_EQUIPMENT);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const docRef = doc(db, 'companies', companyId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().company_equipment) {
          setEquipment(docSnap.data().company_equipment);
        }
      } catch (err) {
        console.error('Failed to fetch equipment data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSaveData = async (updatedList) => {
    setSaving(true);
    try {
      const docRef = doc(db, 'companies', companyId);
      await setDoc(docRef, { company_equipment: updatedList }, { merge: true });
      setEquipment(updatedList);
      setShowEditor(false);
      setEditingId(null);
    } catch (err) {
      console.error('Error saving equipment', err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (eq) => {
    setFormData(eq);
    setEditingId(eq.id);
    setShowEditor(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Remove this equipment?")) return;
    const updatedList = equipment.filter(e => e.id !== id);
    handleSaveData(updatedList);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    let updatedList;
    if (editingId) {
      updatedList = equipment.map(eq => eq.id === editingId ? formData : eq);
    } else {
      updatedList = [...equipment, { ...formData, id: Date.now().toString() }];
    }
    handleSaveData(updatedList);
  };

  const updateForm = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const updateCert = (certName, val) => {
    setFormData(prev => ({ ...prev, certs: { ...prev.certs, [certName]: val } }));
  };

  // Stats calculation
  const totalCostDay = equipment.reduce((sum, e) => sum + (Number(e.costPerDay) || 0), 0);
  const totalCostMonth = totalCostDay * 22; // approx 22 working days
  const underutilised = equipment.filter(e => (Number(e.utilisation) || 0) < 60).length;
  const avgUtilisation = equipment.length ? Math.round(equipment.reduce((sum, e) => sum + (Number(e.utilisation) || 0), 0) / equipment.length) : 0;

  if (loading) {
    return <div className="page active"><div className="ph"><h1>Loading Equipment...</h1></div></div>;
  }

  return (
    <div className="page active" id="page-equipment">
      <div className="ph-row">
        <div className="ph">
          <h1>Equipment Intelligence</h1>
          <p>Track your fleet — utilisation, downtime, cost per hour, and hire-vs-own decisions</p>
        </div>
      </div>

      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="stat acc"><div className="stat-l">Total plant cost (month)</div><div className="stat-v">R{totalCostMonth.toLocaleString()}</div><div className="stat-s">Own + hired</div></div>
        <div className="stat"><div className="stat-l">Underutilised</div><div className="stat-v" style={{color: underutilised > 0 ? '#D97706' : 'var(--green)'}}>{underutilised}</div><div className="stat-s">Below 60% utilisation</div></div>
        <div className="stat"><div className="stat-l">Equipment count</div><div className="stat-v">{equipment.length}</div><div className="stat-s">Total fleet size</div></div>
        <div className="stat"><div className="stat-l">Fleet utilisation</div><div className="stat-v" style={{color: avgUtilisation >= 80 ? 'var(--green)' : '#D97706'}}>{avgUtilisation}%</div><div className="stat-s">Target: 80%+</div></div>
      </div>

      {showEditor && (
        <div className="card" style={{ border: '1px solid var(--navy)', background: 'var(--offwhite)' }}>
          <div className="ct">
            <i className="ti ti-edit"></i> {editingId ? 'Edit Equipment' : 'Add New Equipment'}
          </div>
          <form onSubmit={handleSaveForm} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="fg">
              <label className="fl">Name/Model</label>
              <input required className="fi" value={formData.name} onChange={e => updateForm('name', e.target.value)} placeholder="e.g. 20T Excavator" />
            </div>
            <div className="fg">
              <label className="fl">Type</label>
              <select className="fi" value={formData.type} onChange={e => updateForm('type', e.target.value)}>
                <option value="Plant">Plant</option>
                <option value="Vehicle">Vehicle</option>
                <option value="Lifting">Lifting</option>
              </select>
            </div>
            <div className="fg">
              <label className="fl">Ownership</label>
              <select className="fi" value={formData.ownership} onChange={e => updateForm('ownership', e.target.value)}>
                <option value="Owned">Owned</option>
                <option value="Hired">Hired</option>
              </select>
            </div>
            <div className="fg">
              <label className="fl">Cost / day (R)</label>
              <input type="number" className="fi" value={formData.costPerDay} onChange={e => updateForm('costPerDay', e.target.value)} placeholder="e.g. 4200" />
            </div>
            <div className="fg">
              <label className="fl">Utilisation (%)</label>
              <input type="number" min="0" max="100" className="fi" value={formData.utilisation} onChange={e => updateForm('utilisation', e.target.value)} placeholder="e.g. 85" />
            </div>
            <div className="fg">
              <label className="fl">Project Assigned</label>
              <input className="fi" value={formData.projectAssigned} onChange={e => updateForm('projectAssigned', e.target.value)} placeholder="e.g. N3 Rehab" />
            </div>
            <div className="fg">
              <label className="fl">Maintenance Due / Date</label>
              <input className="fi" value={formData.maintenanceDue} onChange={e => updateForm('maintenanceDue', e.target.value)} placeholder="e.g. 15 Aug 2026" />
            </div>
            <div className="fg">
              <label className="fl">Status</label>
              <select className="fi" value={formData.status} onChange={e => updateForm('status', e.target.value)}>
                <option value="Active">Active</option>
                <option value="Underused">Underused</option>
                <option value="Service due">Service due</option>
                <option value="Standby">Standby</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
              <div className="fl" style={{ marginBottom: '0.5rem' }}>Compliance & Expiry Dates</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                {Object.keys(EMPTY_EQUIPMENT.certs).map(c => (
                  <div key={c}>
                    <label style={{ fontSize: '10px', color: 'var(--ink3)' }}>{c}</label>
                    <input type="date" className="fi" value={formData.certs[c] || ''} onChange={e => updateCert(c, e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowEditor(false)}>Cancel</button>
              <button type="submit" className="btn btn-green" disabled={saving}>
                <i className="ti ti-device-floppy"></i> {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="ct">
          <i className="ti ti-backhoe"></i> Fleet tracker 
          {!showEditor && (
            <button className="btn btn-outline" style={{marginLeft: 'auto', fontSize: '10px', padding: '3px 8px'}} onClick={() => {
              setFormData(EMPTY_EQUIPMENT);
              setEditingId(null);
              setShowEditor(true);
            }}>
              <i className="ti ti-plus"></i> Add plant
            </button>
          )}
        </div>
        <div style={{overflowX: 'auto'}}>
          <table className="rt" style={{minWidth: '800px'}}>
            <thead>
              <tr>
                <th>Equipment</th>
                <th>Ownership</th>
                <th>Cost/day</th>
                <th>Utilisation</th>
                <th>Project assigned</th>
                <th>Maintenance due</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {equipment.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--ink4)' }}>No equipment added yet. Click 'Add plant' to start.</td></tr>
              ) : equipment.map(eq => (
                <tr key={eq.id}>
                  <td style={{fontWeight: 600}}>{eq.name} <div style={{fontSize: '9px', color: 'var(--ink3)'}}>{eq.type}</div></td>
                  <td>
                    <span className={`badge ${eq.ownership === 'Hired' ? 'ba' : 'bg'}`}>{eq.ownership}</span>
                  </td>
                  <td>R{Number(eq.costPerDay).toLocaleString()}</td>
                  <td>
                    <span style={{color: (Number(eq.utilisation) || 0) >= 80 ? 'var(--green)' : '#D97706', fontWeight: 700}}>
                      {eq.utilisation}%
                    </span>
                  </td>
                  <td>{eq.projectAssigned || '-'}</td>
                  <td style={{ color: eq.status === 'Service due' ? '#EF4444' : 'inherit', fontWeight: eq.status === 'Service due' ? 600 : 'normal' }}>
                    {eq.maintenanceDue || '-'}
                  </td>
                  <td>
                    <span className={`badge ${eq.status === 'Active' ? 'bg' : eq.status === 'Underused' ? 'ba' : eq.status === 'Service due' ? 'br' : 'bo'}`}>
                      {eq.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button className="btn btn-outline" style={{ padding: '2px 6px', fontSize: '10px' }} onClick={() => handleEdit(eq)}><i className="ti ti-edit"></i></button>
                      <button className="btn btn-outline" style={{ padding: '2px 6px', fontSize: '10px', color: '#EF4444', borderColor: '#FCA5A5' }} onClick={() => handleDelete(eq.id)}><i className="ti ti-trash"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
