import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      padding: '20px'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px', margin: 0, padding: '24px', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div className="ct" style={{ margin: 0, border: 'none', padding: 0 }}><i className="ti ti-layer"></i> {title}</div>
          <i className="ti ti-x" style={{ cursor: 'pointer', fontSize: '20px', color: 'var(--ink3)' }} onClick={onClose}></i>
        </div>
        {children}
      </div>
    </div>
  );
};

export default function Compliance() {
  const [certificates, setCertificates] = useState([]);
  const [profile, setProfile] = useState(null);
  
  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, filePath, name }
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Form State
  const [file, setFile] = useState(null);
  const [certName, setCertName] = useState('');
  const [certType, setCertType] = useState('Registration');
  const [expiry, setExpiry] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: pData } = await supabase.from('company_profile').select('company_name').limit(1).single();
    if (pData) setProfile(pData);

    const { data: cData } = await supabase.from('compliance_certificates').select('*').order('created_at', { ascending: false });
    if (cData) setCertificates(cData);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !certName) return;
    setUploading(true);

    try {
      const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;
      const filePath = `certs/${fileName}`;

      // 1. Upload to Storage
      const { error: uploadError } = await supabase.storage
        .from('compliance_documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Insert into DB
      const { error: insertError } = await supabase
        .from('compliance_certificates')
        .insert({
          certificate_name: certName,
          certificate_type: certType,
          expiry_date: expiry || null,
          file_path: filePath,
          status: 'Valid'
        });

      if (insertError) throw insertError;

      // Reset form & refresh
      setFile(null);
      setCertName('');
      setExpiry('');
      setIsUploadOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error uploading document: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.filePath) {
        await supabase.storage.from('compliance_documents').remove([deleteTarget.filePath]);
      }
      const { error } = await supabase.from('compliance_certificates').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error deleting certificate: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  const downloadFile = async (filePath) => {
    const { data, error } = await supabase.storage.from('compliance_documents').createSignedUrl(filePath, 60);
    if (error) {
      alert('Error downloading file');
      return;
    }
    window.open(data.signedUrl, '_blank');
  };

  const getStatusIcon = (status) => {
    return null;
  };

  const groupedCerts = certificates.reduce((acc, cert) => {
    if (!acc[cert.certificate_type]) acc[cert.certificate_type] = [];
    acc[cert.certificate_type].push(cert);
    return acc;
  }, {});

  return (
    <div className="page active" id="page-compliance">
      <div className="ph-row">
        <div className="ph">
          <h1>Compliance Intelligence</h1>
          <p>{profile?.company_name || 'Your Company'} certificate tracking, expiry alerts, and vault</p>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
          <button className="btn btn-gold" onClick={() => setIsUploadOpen(true)}>
            <i className="ti ti-upload"></i> Upload Certificate
          </button>
          <div className="score-circle high">
            <div className="score-num">92</div>
            <div className="score-lbl">SCORE</div>
          </div>
        </div>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>
      
      {/* Empty State */}
      {Object.keys(groupedCerts).length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <i className="ti ti-folders" style={{ fontSize: '48px', color: 'var(--border-strong)', marginBottom: '15px' }}></i>
          <h3 style={{ margin: '0 0 10px 0' }}>Your vault is empty</h3>
          <p style={{ color: 'var(--ink3)', margin: '0 0 20px 0' }}>Upload your first statutory or professional certificate to start tracking compliance.</p>
          <button className="btn btn-outline" onClick={() => setIsUploadOpen(true)}>Upload Now</button>
        </div>
      )}

      {/* Grid of Categories */}
      <div className="g2">
        {Object.keys(groupedCerts).map(type => (
          <div className="card" key={type}>
            <div className="ct"><i className="ti ti-folder"></i> {type}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {groupedCerts[type].map(cert => (
                <div className="comp-row" key={cert.id} style={{ padding: '12px', background: 'var(--surface2)', borderRadius: '6px' }}>
                  {getStatusIcon(cert.status)}
                  <div style={{flex: 1}}>
                    <div className="comp-name" style={{ fontSize: '13px' }}>{cert.certificate_name}</div>
                    <div className="comp-date">
                      {cert.expiry_date ? `Expires ${new Date(cert.expiry_date).toLocaleDateString()}` : 'No expiry set'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {cert.file_path && (
                      <div className="comp-action" onClick={() => downloadFile(cert.file_path)}>View</div>
                    )}
                    <div className="comp-action" style={{color: '#EF4444'}} onClick={() => setDeleteTarget({ id: cert.id, filePath: cert.file_path, name: cert.certificate_name })}>Delete</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Certificate">
        <form onSubmit={handleUpload}>
          <div className="fg" style={{marginBottom: '15px'}}>
            <div className="fl">Certificate Name</div>
            <input type="text" className="fi" value={certName} onChange={(e) => setCertName(e.target.value)} required placeholder="e.g., CIDB Grade 1" />
          </div>
          <div className="fr" style={{marginBottom: '15px'}}>
            <div className="fg">
              <div className="fl">Category</div>
              <select className="fs" value={certType} onChange={(e) => setCertType(e.target.value)}>
                <option>Registration</option>
                <option>Tax & Financial</option>
                <option>B-BBEE</option>
                <option>Health & Safety</option>
                <option>Other</option>
              </select>
            </div>
            <div className="fg">
              <div className="fl">Expiry Date (Optional)</div>
              <input type="date" className="fi" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
            </div>
          </div>
          <div className="fg" style={{marginBottom: '20px'}}>
            <div className="fl">Document File (PDF/Image)</div>
            <input type="file" className="fi" onChange={(e) => setFile(e.target.files[0])} required style={{padding: '7px'}} />
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsUploadOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-gold" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Save to Vault'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Certificate">
        <p style={{ margin: '0 0 20px 0', color: 'var(--ink2)', lineHeight: 1.5 }}>
          Are you sure you want to permanently delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone and the file will be removed from your vault.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</button>
          <button className="btn" style={{ background: '#EF4444', color: 'white' }} onClick={executeDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </Modal>

    </div>
  );
}
