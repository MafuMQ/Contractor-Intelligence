import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, doc, getDocs, addDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';

import { useAuth } from '../contexts/AuthContext';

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

export default function Tender() {
  const { companyId } = useAuth();
  const navigate = useNavigate();
  const [tenders, setTenders] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tenderName, setTenderName] = useState('');
  const [creating, setCreating] = useState(false);
  
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  const [alertMessage, setAlertMessage] = useState(null);

  useEffect(() => {
    fetchTenders();
  }, []);

  const fetchTenders = async () => {
    try {
      const tendersRef = collection(db, 'companies', companyId, 'tenders');
      const q = query(tendersRef, orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetchedTenders = [];
      querySnapshot.forEach((doc) => {
        fetchedTenders.push({ id: doc.id, ...doc.data() });
      });
      setTenders(fetchedTenders);
    } catch(err) {
      console.error(err);
      setAlertMessage("Failed to fetch tenders.");
    }
  };

  const handleCreateTender = async () => {
    if (!tenderName.trim()) {
      setAlertMessage("Please enter a Tender Name");
      return;
    }
    setCreating(true);
    try {
      const tendersRef = collection(db, 'companies', companyId, 'tenders');
      const newTenderDoc = await addDoc(tendersRef, {
        title: tenderName.trim(),
        rfp_code: '',
        cidb_grade: 'Unknown',
        source_type: 'manual',
        stage: 'To Analyse',
        analysis_status: 'none',
        documents: [],
        created_at: new Date().toISOString()
      });

      // Add to pipeline
      const pipelineRef = collection(db, 'companies', companyId, 'project_pipeline');
      await addDoc(pipelineRef, {
        tender_id: newTenderDoc.id,
        stage: 'To Analyse',
        created_at: new Date().toISOString()
      });

      setIsModalOpen(false);
      setTenderName('');
      navigate(`/tender/${newTenderDoc.id}`);
    } catch (err) {
      console.error(err);
      setAlertMessage("Failed to create tender: " + err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (e, tenderItem) => {
    e.stopPropagation();
    setDeleteTarget(tenderItem);
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.documents) {
        const filePaths = deleteTarget.documents
          .filter(d => d.type === 'file' && d.path)
          .map(d => d.path);
        for (const filePath of filePaths) {
          const storageRef = ref(storage, filePath);
          await deleteObject(storageRef).catch(e => console.error("Failed to delete file", e));
        }
      }
      
      const tenderRef = doc(db, 'companies', companyId, 'tenders', deleteTarget.id);
      await deleteDoc(tenderRef);
      
      // Attempt to clean up pipeline if any exists
      try {
        const pipelineRef = collection(db, 'companies', companyId, 'project_pipeline');
        const pipeSnaps = await getDocs(pipelineRef);
        pipeSnaps.forEach(async (pDoc) => {
          if (pDoc.data().tender_id === deleteTarget.id) {
            await deleteDoc(pDoc.ref);
          }
        });
      } catch(e) {}
      
      setDeleteTarget(null);
      fetchTenders();
    } catch (err) {
      console.error(err);
      setAlertMessage('Error deleting tender: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page active" id="page-tenders">
      <div className="ph-row">
        <div className="ph">
          <h1>Tenders</h1>
          <p>Manage all your tender opportunities, extract AI insights, and prepare for pipeline</p>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
          <button className="btn btn-gold" onClick={() => setIsModalOpen(true)}>
            <i className="ti ti-plus"></i> Add Tender
          </button>
        </div>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>

      {/* Empty State */}
      {tenders.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <i className="ti ti-robot" style={{ fontSize: '48px', color: 'var(--border-strong)', marginBottom: '15px' }}></i>
          <h3 style={{ margin: '0 0 10px 0' }}>No tenders found</h3>
          <p style={{ color: 'var(--ink3)', margin: '0 0 20px 0' }}>Create your first tender to extract insights and risks.</p>
          <button className="btn btn-outline" onClick={() => setIsModalOpen(true)}>Add Tender</button>
        </div>
      )}

      {/* Results List */}
      <div className="g2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', gridColumn: '1 / -1' }}>
          {tenders.map(tender => (
            <div 
              className="card" 
              key={tender.id} 
              style={{ cursor: 'pointer', transition: 'box-shadow 0.2s ease', border: '1px solid var(--border)' }}
              onClick={() => navigate(`/tender/${tender.id}`)}
              onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)'}
              onMouseOut={(e) => e.currentTarget.style.boxShadow = 'none'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {tender.title}
                    {tender.analysis_status === 'completed' && <span className="badge bna" style={{ background: '#D1FAE5', color: '#059669', fontSize: '10px', padding: '2px 6px' }}>Analyzed</span>}
                    {tender.analysis_status === 'error' && <span className="badge bna" style={{ background: '#FEE2E2', color: '#DC2626', fontSize: '10px', padding: '2px 6px' }}>Error</span>}
                    {tender.analysis_status === 'processing' && <span className="badge bna" style={{ background: '#FEF3C7', color: '#D97706', fontSize: '10px', padding: '2px 6px' }}>Processing</span>}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--ink3)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span>Created {new Date(tender.created_at).toLocaleDateString()}</span>
                    {tender.stage && <span style={{ color: 'var(--ink2)' }}><i className="ti ti-layout-kanban"></i> {tender.stage}</span>}
                    {tender.source_type === 'alert' && <span style={{ color: 'var(--gold)' }}><i className="ti ti-bolt"></i> Alert</span>}
                  </div>
                  
                  {tender.extracted_data && tender.analysis_status === 'completed' && (
                    <div style={{ fontSize: '12px', color: 'var(--ink2)', marginTop: '8px', display: 'flex', gap: '15px' }}>
                       {tender.extracted_data.rfp_code && <span><strong>RFP:</strong> {tender.extracted_data.rfp_code}</span>}
                       {tender.extracted_data.closing_date && <span style={{color: '#EF4444'}}><strong>Closes:</strong> {tender.extracted_data.closing_date}</span>}
                    </div>
                  )}

                  <div style={{ fontSize: '11px', color: 'var(--ink3)', marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {tender.documents?.map((doc, i) => (
                      <span key={i} style={{ background: 'var(--surface2)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                        {doc.type === 'file' ? <><i className="ti ti-file" style={{color: 'var(--gold)'}}></i> {doc.name}</> : <><i className="ti ti-link" style={{color: '#3B82F6'}}></i> {doc.url}</>}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '12px', color: '#EF4444', borderColor: '#FEE2E2', background: '#FEF2F2' }} onClick={(e) => handleDelete(e, tender)} title="Delete Tender">
                    <i className="ti ti-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Staging Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Tender Object">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="fg">
            <div className="fl">Tender Name</div>
            <input type="text" className="fi" value={tenderName} onChange={e => setTenderName(e.target.value)} placeholder="e.g. PRASA Rail Fence Upgrade" disabled={creating} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button className="btn btn-outline" onClick={() => setIsModalOpen(false)} disabled={creating}>Cancel</button>
            <button className="btn btn-gold" onClick={handleCreateTender} disabled={creating}>
              {creating ? 'Creating...' : 'Create Tender'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Tender">
        <p style={{ margin: '0 0 20px 0', color: 'var(--ink2)', lineHeight: 1.5 }}>
          Are you sure you want to permanently delete <strong>{deleteTarget?.title}</strong>? This action cannot be undone and any associated files will be removed.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</button>
          <button className="btn" style={{ background: '#EF4444', color: 'white' }} onClick={executeDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </Modal>

      {/* Alert Modal */}
      <Modal isOpen={!!alertMessage} onClose={() => setAlertMessage(null)} title="Notice">
        <p style={{ margin: '0 0 20px 0', color: 'var(--ink2)', lineHeight: 1.5 }}>
          {alertMessage}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-gold" onClick={() => setAlertMessage(null)}>OK</button>
        </div>
      </Modal>

    </div>
  );
}
