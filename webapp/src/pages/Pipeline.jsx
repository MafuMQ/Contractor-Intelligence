import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

const COMPANY_ID = 'default_company';

const Modal = ({ isOpen, onClose, title, children, alignTop }) => {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: alignTop ? 'flex-start' : 'center', justifyContent: 'center', zIndex: 1000,
      padding: '40px 20px', overflowY: 'auto'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '600px', margin: '0 auto', padding: '24px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div className="ct" style={{ margin: 0, border: 'none', padding: 0 }}><i className="ti ti-layer"></i> {title}</div>
          <i className="ti ti-x" style={{ cursor: 'pointer', fontSize: '20px', color: 'var(--ink3)' }} onClick={onClose}></i>
        </div>
        {children}
      </div>
    </div>
  );
};

export default function Pipeline() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const columns = ['To Analyse', 'Pricing', 'Submitted', 'Awarded/Lost'];

  useEffect(() => {
    fetchPipeline();

    const handleClickOutside = () => setMenuOpenId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchPipeline = async () => {
    try {
      const pipelineRef = collection(db, 'companies', COMPANY_ID, 'project_pipeline');
      const pipelineSnap = await getDocs(pipelineRef);
      const pipelineData = [];
      pipelineSnap.forEach(doc => pipelineData.push({ id: doc.id, ...doc.data() }));
      
      const tendersRef = collection(db, 'companies', COMPANY_ID, 'tenders');
      const tendersSnap = await getDocs(tendersRef);
      const tendersMap = {};
      tendersSnap.forEach(doc => tendersMap[doc.id] = { id: doc.id, ...doc.data() });
      
      const projectsData = pipelineData.map(p => ({
        ...p,
        tenders: tendersMap[p.tender_id] || null
      }));
      
      setProjects(projectsData);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDragStart = (e, id) => {
    e.dataTransfer.setData('id', id);
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDrop = async (e, newStage) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('id');
    if (!id) return;

    // Optimistic UI update
    setProjects(prev => prev.map(p => p.id === id ? { ...p, stage: newStage } : p));

    // DB update
    try {
      const pRef = doc(db, 'companies', COMPANY_ID, 'project_pipeline', id);
      await updateDoc(pRef, { stage: newStage });
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const tender = deleteTarget.tenders;
      if (tender) {
        if (tender.source_type === 'alert') {
          const alertRef = doc(db, 'tender_alerts', tender.source_id);
          await updateDoc(alertRef, { is_saved: false }).catch(e => console.error("Could not update tender_alerts", e));
        } else if (tender.source_type === 'intelligence') {
          const logRef = doc(db, 'companies', COMPANY_ID, 'tender_intelligence_logs', tender.source_id);
          await updateDoc(logRef, { is_saved: false }).catch(e => console.error("Could not update tender_intelligence_logs", e));
        }
        const tenderRef = doc(db, 'companies', COMPANY_ID, 'tenders', tender.id);
        await deleteDoc(tenderRef);
      }
      const pRef = doc(db, 'companies', COMPANY_ID, 'project_pipeline', deleteTarget.id);
      await deleteDoc(pRef);
      
      // Update UI
      setProjects(prev => prev.filter(p => p.id !== deleteTarget.id));
    } catch(err) {
      console.error(err);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="page active" id="page-pipeline">
      <div className="ph-row">
        <div className="ph">
          <h1>Project Pipeline</h1>
          <p>Track every JERNUAMBO FSG tender from discovery to project close-out</p>
        </div>
        <button className="btn btn-navy" onClick={() => navigate('/tender')}><i className="ti ti-plus"></i> Add tender</button>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--ink3)' }}>Loading pipeline...</div>
      ) : (
        <div className="kanban">
          {columns.map(col => {
            const colProjects = projects.filter(p => p.stage === col);
            return (
              <div 
                key={col} 
                className="kcol" 
                onDragOver={onDragOver} 
                onDrop={(e) => onDrop(e, col)}
              >
                <div className="kcol-title">{col} <span className="kcount">{colProjects.length}</span></div>
                
                {colProjects.length === 0 && (
                  <div style={{ padding: '20px', textAlign: 'center', color: 'var(--ink4)', fontSize: '12px', border: '1px dashed var(--border)', borderRadius: '6px' }}>
                    Drop tenders here
                  </div>
                )}

                {colProjects.map(p => (
                  <div 
                    key={p.id} 
                    className="kcard"
                    draggable="true"
                    onDragStart={(e) => onDragStart(e, p.id)}
                    style={{
                      background: 'white',
                      border: '1px solid var(--border)',
                      borderRadius: '6px',
                      padding: '12px 35px 12px 15px', // extra right padding for the ... button
                      cursor: 'grab',
                      position: 'relative'
                    }}
                  >
                    <div className="kcard-title" style={{ margin: 0 }}>{p.tenders?.title || 'Unknown Tender'}</div>
                    
                    {/* Menu Button */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === p.id ? null : p.id); }}
                      style={{
                        position: 'absolute',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        right: '10px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--ink4)',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '4px',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.color = 'var(--navy)'; e.currentTarget.style.background = 'var(--surface2)'; }}
                      onMouseOut={(e) => { e.currentTarget.style.color = 'var(--ink4)'; e.currentTarget.style.background = 'transparent'; }}
                    >
                      <i className="ti ti-dots-vertical" style={{ fontSize: '14px' }}></i>
                    </button>
                    
                    {/* Dropdown Menu */}
                    {menuOpenId === p.id && (
                      <div style={{
                        position: 'absolute',
                        top: '35px',
                        right: '10px',
                        background: 'white',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        zIndex: 10,
                        overflow: 'hidden'
                      }}>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setMenuOpenId(null); setDeleteTarget(p); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            width: '100%', padding: '8px 12px', fontSize: '12px',
                            border: 'none', background: 'transparent', cursor: 'pointer',
                            color: '#EF4444', textAlign: 'left'
                          }}
                          onMouseOver={(e) => { e.currentTarget.style.background = '#FEF2F2'; }}
                          onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <i className="ti ti-trash"></i> Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Project">
        <p style={{ margin: '0 0 20px 0', color: 'var(--ink2)', lineHeight: 1.5 }}>
          Are you sure you want to remove <strong>{deleteTarget?.tenders?.title || 'Unknown Tender'}</strong> from your pipeline?
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</button>
          <button className="btn" style={{ background: '#EF4444', color: 'white' }} onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
