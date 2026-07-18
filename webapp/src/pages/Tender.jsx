import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, doc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, query, orderBy, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';

const COMPANY_ID = 'default_company';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';

const SCRAPER_URL = import.meta.env.VITE_SCRAPER_URL || 'http://localhost:3001';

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
  const location = useLocation();
  const [logs, setLogs] = useState([]);
  
  // Staging Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tenderName, setTenderName] = useState('');
  const [stagedFiles, setStagedFiles] = useState([]);
  const [stagedLinks, setStagedLinks] = useState([]);
  const [newLink, setNewLink] = useState('');
  const [uploading, setUploading] = useState(false);
  const [sourceType, setSourceType] = useState('Manual');
  
  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  // Alert Modal State
  const [alertMessage, setAlertMessage] = useState(null);
  
  // Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location.state?.autoTender) {
      const { autoTender } = location.state;
      setTenderName(autoTender.title);
      setSourceType('Auto-Alert');
      setIsModalOpen(true);
      window.history.replaceState({}, document.title);

      if (autoTender.detail_url) {
        // Stage the main webpage link first
        setStagedLinks([autoTender.detail_url]);
        
        // Asynchronously fetch document links
        fetch(`${SCRAPER_URL}/scrape/detail`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: autoTender.detail_url })
        })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.documents && data.documents.length > 0) {
            const docUrls = data.documents.map(d => d.url);
            setStagedLinks(prev => {
              const allLinks = new Set([...prev, ...docUrls]);
              return Array.from(allLinks);
            });
          }
        })
        .catch(err => console.error("Failed to fetch detail docs:", err));
      }
    }
  }, [location.state]);

  const fetchLogs = async () => {
    const logsRef = collection(db, 'companies', COMPANY_ID, 'tender_intelligence_logs');
    const q = query(logsRef, orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(q);
    const fetchedLogs = [];
    querySnapshot.forEach((doc) => {
      fetchedLogs.push({ id: doc.id, ...doc.data() });
    });
    setLogs(fetchedLogs);
  };

  const fileToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const analyzeTender = async (logId, documents) => {
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("VITE_GEMINI_API_KEY is missing in .env.local");

      let prompt = `You are an expert South African Quantity Surveyor and Estimator.
Analyze the following tender document(s) and extract the required information. Combine the context from all provided files and links into a single unified analysis.
If information is missing or cannot be found, write "Unknown" for that field. If a field is not applicable to the tender, write "Not Applicable".
Return ONLY a valid JSON object with the following keys exactly:
- "rfp_code": Request for Proposal Code (e.g. "HO/PGC/DMP/516/06/2026").
- "cidb_grade": Required CIDB.
- "department": Department.
- "bid_description": Bid Description.
- "scope": A brief 2-3 sentence summary of the project scope.
- "location": Place where goods, works or services are required.
- "opening_date": Opening Date.
- "closing_date": Closing Date.
- "contact_person": An array of strings detailing Enquiries/Contact Person details (e.g. ["Name: John Doe", "Email: john@...", "Tel: 011..."]).
- "briefing_session": Briefing Session (Yes/No).
- "compulsory_briefing": Compulsory Briefing (Yes/No).
- "briefing_details": Briefing Session details (Date, Venue).
- "special_conditions": An array of strings detailing Special Conditions.
- "red_flags": An array of strings detailing any major risks, short deadlines, or strict penalties.
- "compliance_checklist": An array of strings listing mandatory returnable documents (e.g., "Valid Tax Clearance", "MBD 4").`;

      const parts = [];
      const linkUrls = documents.filter(d => d.type === 'link').map(d => d.url);
      if (linkUrls.length > 0) {
        prompt += `\n\nReference Links to analyze:\n${linkUrls.join('\n')}`;
      }
      parts.push({ text: prompt });

      // Fetch links via proxy
      for (const linkUrl of linkUrls) {
        try {
          const proxyRes = await fetch(`${SCRAPER_URL}/proxy/fetch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: linkUrl })
          });
          const proxyData = await proxyRes.json();
          if (proxyData.success) {
            if (proxyData.type === 'text') {
              parts.push({ text: `\n\n--- Webpage Content (${linkUrl}) ---\n${proxyData.content}` });
            } else if (proxyData.type === 'file') {
              let mime = proxyData.mimeType || 'application/pdf';
              // Servers often mistakenly return PDFs as generic binary streams
              if (mime.includes('octet-stream')) {
                if (linkUrl.toLowerCase().includes('.txt')) mime = 'text/plain';
                else mime = 'application/pdf';
              }
              // Ensure consistent pdf mimetype for Gemini
              if (mime.includes('pdf')) mime = 'application/pdf';
              
              parts.push({ inlineData: { mimeType: mime, data: proxyData.base64 } });
            }
          } else {
            console.warn("Proxy fetch failed for", linkUrl, proxyData.error);
          }
        } catch (err) {
          console.warn("Proxy fetch error for", linkUrl, err);
        }
      }

      // Fetch all files
      const files = documents.filter(d => d.type === 'file');
      for (const file of files) {
        const storageRef = ref(storage, file.path);
        const urlData = await getDownloadURL(storageRef);
        const response = await fetch(urlData);
        const blob = await response.blob();
        
        const fileNameLower = file.name.toLowerCase();
        
        if (fileNameLower.endsWith('.xlsx') || fileNameLower.endsWith('.xls') || fileNameLower.endsWith('.csv')) {
          // Parse Spreadsheet to CSV
          const arrayBuffer = await blob.arrayBuffer();
          const workbook = XLSX.read(arrayBuffer, { type: 'array' });
          let combinedCsv = `\n\n--- Spreadsheet Context (${file.name}) ---\n`;
          for (const sheetName of workbook.SheetNames) {
            combinedCsv += `\nSheet: ${sheetName}\n`;
            combinedCsv += XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
          }
          parts.push({ text: combinedCsv });
          
        } else if (fileNameLower.endsWith('.docx')) {
          // Parse DOCX to raw text
          const arrayBuffer = await blob.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          parts.push({ text: `\n\n--- Document Context (${file.name}) ---\n${result.value}` });
          
        } else {
          // Send PDF, TXT, or Image as inlineData
          const base64 = await fileToBase64(blob);
          const mimeType = blob.type || (fileNameLower.endsWith('.txt') ? 'text/plain' : 'application/pdf');
          parts.push({ inlineData: { mimeType, data: base64 } });
        }
      }

      const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      const geminiData = await geminiRes.json();
      if (!geminiRes.ok) throw new Error(geminiData.error?.message || "Gemini API Error");

      const extractedText = geminiData.candidates[0].content.parts[0].text;
      const extractedJson = JSON.parse(extractedText);

      const logRef = doc(db, 'companies', COMPANY_ID, 'tender_intelligence_logs', logId);
      await updateDoc(logRef, {
        status: 'completed',
        extracted_data: extractedJson,
        updated_at: new Date().toISOString()
      });

    } catch (err) {
      console.error("AI Analysis failed:", err);
      const logRef = doc(db, 'companies', COMPANY_ID, 'tender_intelligence_logs', logId);
      await updateDoc(logRef, {
        status: 'error',
        extracted_data: { error: err.message },
        updated_at: new Date().toISOString()
      });
    }
  };

  const handleStageFiles = (e) => {
    const files = Array.from(e.target.files);
    setStagedFiles(prev => [...prev, ...files]);
    e.target.value = ''; // Reset input
  };

  const removeStagedFile = (idx) => {
    setStagedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAddLink = () => {
    if (newLink.trim()) {
      setStagedLinks(prev => [...prev, newLink.trim()]);
      setNewLink('');
    }
  };

  const removeStagedLink = (idx) => {
    setStagedLinks(prev => prev.filter((_, i) => i !== idx));
  };

  const handleStartAnalysis = async () => {
    if (!tenderName.trim()) { setAlertMessage("Please enter a Tender Name"); return; }
    if (stagedFiles.length === 0 && stagedLinks.length === 0) { setAlertMessage("Please add at least one document or link"); return; }

    setUploading(true);
    try {
      const documentRecords = [];
      
      // Upload files
      for (const file of stagedFiles) {
        const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;
        const filePath = `tender_documents/tenders/${fileName}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, file);
        documentRecords.push({ type: 'file', name: file.name, path: filePath });
      }

      // Add links
      for (const link of stagedLinks) {
        documentRecords.push({ type: 'link', url: link });
      }

      // Insert DB Log
      const logsRef = collection(db, 'companies', COMPANY_ID, 'tender_intelligence_logs');
      const newLogRef = await addDoc(logsRef, {
        tender_title: tenderName,
        documents: documentRecords,
        status: 'processing',
        source: sourceType,
        created_at: new Date().toISOString()
      });
      const logData = { id: newLogRef.id };

      // Close modal and clean up
      setStagedFiles([]);
      setStagedLinks([]);
      setTenderName('');
      setSourceType('Manual');
      setIsModalOpen(false);
      
      fetchLogs();
      analyzeTender(logData.id, documentRecords);
      
    } catch (err) {
      console.error(err);
      setAlertMessage("Failed to start analysis: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (log) => {
    setDeleteTarget(log);
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.documents) {
        const filePaths = deleteTarget.documents.filter(d => d.type === 'file').map(d => d.path);
        for (const filePath of filePaths) {
          const storageRef = ref(storage, filePath);
          await deleteObject(storageRef).catch(e => console.error("Failed to delete file", e));
        }
      } else if (deleteTarget.file_path) {
        const storageRef = ref(storage, deleteTarget.file_path);
        await deleteObject(storageRef).catch(e => console.error("Failed to delete file", e));
      }
      
      const logRef = doc(db, 'companies', COMPANY_ID, 'tender_intelligence_logs', deleteTarget.id);
      await deleteDoc(logRef);
      setDeleteTarget(null);
      fetchLogs();
    } catch (err) {
      console.error(err);
      setAlertMessage('Error deleting analysis: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleRedo = async (log) => {
    const logRef = doc(db, 'companies', COMPANY_ID, 'tender_intelligence_logs', log.id);
    await updateDoc(logRef, { status: 'processing', extracted_data: null });
    fetchLogs();
    
    // Use new documents array, fallback to legacy single file_path if old record
    const docs = log.documents || [{ type: 'file', name: log.tender_title, path: log.file_path }];
    analyzeTender(log.id, docs);
  };

  const handleSaveToPipeline = async (log) => {
    try {
      const isCurrentlySaved = log.is_saved;
      
      // Optimistic local update
      setLogs(logs.map(l => l.id === log.id ? { ...l, is_saved: !isCurrentlySaved } : l));
      const logRef = doc(db, 'companies', COMPANY_ID, 'tender_intelligence_logs', log.id);
      await updateDoc(logRef, { is_saved: !isCurrentlySaved });

      if (!isCurrentlySaved) {
        // Basic date parsing attempt
        let parsedDate = null;
        if (log.extracted_data?.closing_date) {
          const d = new Date(log.extracted_data.closing_date);
          if (!isNaN(d.valueOf())) parsedDate = d.toISOString();
        }

        const tendersRef = collection(db, 'companies', COMPANY_ID, 'tenders');
        const tenderDoc = await addDoc(tendersRef, {
          title: log.tender_title,
          rfp_code: log.extracted_data?.rfp_code || '',
          cidb_grade: log.extracted_data?.cidb_grade || 'Unknown',
          value_range: 'Unknown',
          closing_date: parsedDate,
          source_type: 'intelligence',
          source_id: log.id,
          created_at: new Date().toISOString()
        });

        const pipelineRef = collection(db, 'companies', COMPANY_ID, 'project_pipeline');
        await addDoc(pipelineRef, {
          tender_id: tenderDoc.id,
          stage: 'To Analyse',
          created_at: new Date().toISOString()
        });
        
        showToast("Saved to Project Pipeline");
      } else {
        // Delete from tenders if un-saving
        const tendersRef = collection(db, 'companies', COMPANY_ID, 'tenders');
        const qTenders = query(tendersRef, where('source_id', '==', log.id));
        const tenderSnaps = await getDocs(qTenders);
        
        for (const tDoc of tenderSnaps.docs) {
          await deleteDoc(tDoc.ref);
          // Delete associated pipeline records
          const pipelineRef = collection(db, 'companies', COMPANY_ID, 'project_pipeline');
          const qPipe = query(pipelineRef, where('tender_id', '==', tDoc.id));
          const pipeSnaps = await getDocs(qPipe);
          for (const pDoc of pipeSnaps.docs) {
            await deleteDoc(pDoc.ref);
          }
        }
        showToast("Removed from Project Pipeline");
      }
    } catch(err) {
      console.error(err);
      // Revert optimistic update on error
      setLogs(logs.map(l => l.id === log.id ? { ...l, is_saved: log.is_saved } : l));
      setAlertMessage("Failed to update pipeline: " + err.message);
    }
  };


  return (
    <div className="page active" id="page-tender">
      <div className="ph-row">
        <div className="ph">
          <h1>Tender Intelligence</h1>
          <p>Upload multi-part tenders — AI delivers unified scope, risks, and compliance checklists</p>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
          <button className="btn btn-gold" onClick={() => setIsModalOpen(true)}>
            <i className="ti ti-plus"></i> Add Tender
          </button>
        </div>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>

      {/* Empty State */}
      {logs.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <i className="ti ti-robot" style={{ fontSize: '48px', color: 'var(--border-strong)', marginBottom: '15px' }}></i>
          <h3 style={{ margin: '0 0 10px 0' }}>Your tender list is empty</h3>
          <p style={{ color: 'var(--ink3)', margin: '0 0 20px 0' }}>Upload your first tender package to extract insights and risks.</p>
          <button className="btn btn-outline" onClick={() => setIsModalOpen(true)}>Add Tender</button>
        </div>
      )}

      {/* Results List */}
      <div className="g2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', gridColumn: '1 / -1' }}>
          {logs.map(log => (
            <div className="card" key={log.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {log.tender_title}
                    {log.status === 'completed' && <span className="badge bna" style={{ background: '#D1FAE5', color: '#059669', fontSize: '9px', padding: '2px 6px' }}>Completed</span>}
                    {log.status === 'error' && <span className="badge bna" style={{ background: '#FEE2E2', color: '#DC2626', fontSize: '9px', padding: '2px 6px' }}>Error</span>}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--ink3)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>Analyzed on {new Date(log.created_at).toLocaleString()}</span>
                    {log.source === 'Auto-Alert' ? (
                      <span className="badge bgo" style={{ padding: '2px 6px', fontSize: '9px', textTransform: 'uppercase' }}><i className="ti ti-bolt"></i> Auto-Alert</span>
                    ) : (
                      <span className="badge bna" style={{ padding: '2px 6px', fontSize: '9px', textTransform: 'uppercase' }}><i className="ti ti-user"></i> Manual</span>
                    )}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--ink3)', marginTop: '6px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {log.documents?.map((doc, i) => (
                      <span key={i} style={{ background: 'var(--surface2)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                        {doc.type === 'file' ? <><i className="ti ti-file" style={{color: 'var(--gold)'}}></i> {doc.name}</> : <><i className="ti ti-link" style={{color: '#3B82F6'}}></i> <a href={doc.url} target="_blank" rel="noreferrer" style={{color: 'inherit', textDecoration: 'none'}}>{doc.url}</a></>}
                      </span>
                    ))}
                    {!log.documents && log.file_path && (
                      <span style={{ background: 'var(--surface2)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                        <i className="ti ti-file" style={{color: 'var(--gold)'}}></i> {log.file_path.split('/').pop()}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {log.status !== 'processing' && (
                    <>
                      {log.status === 'completed' && (
                        <button 
                          className={`btn ${log.is_saved ? 'btn-green' : 'btn-outline'}`} 
                          style={{ padding: '6px 10px', fontSize: '12px', color: log.is_saved ? 'white' : 'var(--gold)', borderColor: log.is_saved ? 'transparent' : 'rgba(217, 119, 6, 0.2)' }} 
                          onClick={() => handleSaveToPipeline(log)} 
                          title={log.is_saved ? "Saved to Pipeline" : "Save to Pipeline"}
                        >
                          <i className={log.is_saved ? "ti ti-bookmark-filled" : "ti ti-bookmark"}></i>
                        </button>
                      )}
                      <button className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '12px' }} onClick={() => handleRedo(log)} title="Redo Analysis">
                        <i className="ti ti-refresh"></i>
                      </button>
                      <button className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '12px', color: '#EF4444', borderColor: '#FEE2E2', background: '#FEF2F2' }} onClick={() => handleDelete(log)} title="Delete Analysis">
                        <i className="ti ti-trash"></i>
                      </button>
                    </>
                  )}
                  {log.status === 'processing' && (
                    <span className="badge bna" style={{ background: '#FEF3C7', color: '#D97706' }}>
                      <i className="ti ti-loader" style={{ animation: 'spin 2s linear infinite' }}></i> Analyzing...
                    </span>
                  )}
                </div>
              </div>

              {log.status === 'processing' && (
                <div style={{ background: 'var(--surface2)', padding: '15px', borderRadius: '6px', fontSize: '12px', color: 'var(--ink2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ flex: 1, height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                       <div style={{ width: '50%', height: '100%', background: 'var(--gold)', animation: 'pulse 1.5s infinite' }}></div>
                    </div>
                  </div>
                  <div style={{ marginTop: '10px' }}>Reading document(s), consolidating context, identifying scope, and extracting red flags...</div>
                </div>
              )}

              {log.status === 'completed' && log.extracted_data && (
                <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  
                  {/* Top Row: Meta Information */}
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ background: 'var(--surface2)', padding: '8px 12px', borderRadius: '4px', borderLeft: '3px solid var(--navy)', flex: '1 1 200px' }}>
                      <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--ink3)', fontWeight: 700 }}>RFP Code</div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{log.extracted_data.rfp_code || 'Unknown'}</div>
                    </div>
                    <div style={{ background: 'var(--surface2)', padding: '8px 12px', borderRadius: '4px', borderLeft: '3px solid var(--gold)', flex: '1 1 120px' }}>
                      <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--ink3)', fontWeight: 700 }}>Required CIDB</div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{log.extracted_data.cidb_grade || 'Unknown'}</div>
                    </div>
                    <div style={{ background: 'var(--surface2)', padding: '8px 12px', borderRadius: '4px', borderLeft: '3px solid var(--navy)', flex: '1 1 200px' }}>
                      <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--ink3)', fontWeight: 700 }}>Department</div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{log.extracted_data.department || 'Unknown'}</div>
                    </div>
                  </div>

                  {/* Bid Description & Scope & Location */}
                  <div>
                    <strong><i className="ti ti-file-description"></i> Bid Description:</strong> {log.extracted_data.bid_description || 'Unknown'}
                  </div>
                  <div>
                    <strong><i className="ti ti-target"></i> Scope:</strong> {log.extracted_data.scope || 'Unknown'}
                  </div>
                  <div>
                    <strong><i className="ti ti-map-pin"></i> Location:</strong> {log.extracted_data.location || 'Unknown'}
                  </div>

                  {/* Dates */}
                  <div style={{ display: 'flex', gap: '20px', background: 'var(--surface)', padding: '10px 15px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                    <div><strong><i className="ti ti-calendar-event"></i> Opening Date:</strong> <span style={{color: 'var(--ink2)'}}>{log.extracted_data.opening_date || 'Unknown'}</span></div>
                    <div><strong><i className="ti ti-calendar-off"></i> Closing Date:</strong> <span style={{color: '#EF4444', fontWeight: 600}}>{log.extracted_data.closing_date || 'Unknown'}</span></div>
                  </div>

                  {/* Briefing Session & Contact */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                    <div style={{ background: 'var(--surface2)', padding: '12px', borderRadius: '6px' }}>
                      <div style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--navy)' }}><i className="ti ti-users"></i> Briefing Session</div>
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                        <span className="badge bna" style={{ background: 'white' }}>Session: {log.extracted_data.briefing_session || 'Unknown'}</span>
                        <span className="badge bna" style={{ background: 'white' }}>Compulsory: {log.extracted_data.compulsory_briefing || 'Unknown'}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--ink2)' }}>{log.extracted_data.briefing_details || 'Unknown'}</div>
                    </div>
                    
                    <div style={{ background: 'var(--surface2)', padding: '12px', borderRadius: '6px' }}>
                      <div style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--navy)' }}><i className="ti ti-user-scan"></i> Enquiries / Contact</div>
                      <div style={{ fontSize: '12px', color: 'var(--ink2)' }}>
                        {(!log.extracted_data.contact_person || log.extracted_data.contact_person.length === 0 || log.extracted_data.contact_person === 'Unknown' || log.extracted_data.contact_person === 'Not Applicable') ? (
                          <span>{log.extracted_data.contact_person || 'Unknown'}</span>
                        ) : (
                          <ul style={{ margin: '0', paddingLeft: '20px' }}>
                            {Array.isArray(log.extracted_data.contact_person) 
                              ? log.extracted_data.contact_person.map((item, idx) => <li key={idx} style={{ marginBottom: '2px' }}>{item}</li>)
                              : typeof log.extracted_data.contact_person === 'string' 
                                ? log.extracted_data.contact_person.split(';').map((item, idx) => <li key={idx} style={{ marginBottom: '2px' }}>{item.trim()}</li>)
                                : <li>{log.extracted_data.contact_person}</li>
                            }
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Special Conditions */}
                  <div>
                    <strong><i className="ti ti-alert-circle" style={{color: '#F59E0B'}}></i> Special Conditions:</strong>
                    {(!log.extracted_data.special_conditions || log.extracted_data.special_conditions.length === 0 || log.extracted_data.special_conditions === 'Unknown' || log.extracted_data.special_conditions === 'Not Applicable') ? (
                      <div style={{ margin: '5px 0 0 20px', color: 'var(--ink3)' }}>{Array.isArray(log.extracted_data.special_conditions) ? 'None specified.' : log.extracted_data.special_conditions}</div>
                    ) : (
                      <ul style={{ margin: '5px 0 0 0', paddingLeft: '20px', color: 'var(--ink2)' }}>
                        {Array.isArray(log.extracted_data.special_conditions) ? log.extracted_data.special_conditions.map((cond, idx) => (
                          <li key={idx} style={{ marginBottom: '4px' }}>{cond}</li>
                        )) : <li>{log.extracted_data.special_conditions}</li>}
                      </ul>
                    )}
                  </div>

                  {/* Compliance & Red Flags */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                    <div>
                      <strong><i className="ti ti-checkbox"></i> Compliance Checklist:</strong>
                      {(!log.extracted_data.compliance_checklist || log.extracted_data.compliance_checklist.length === 0 || log.extracted_data.compliance_checklist === 'Unknown' || log.extracted_data.compliance_checklist === 'Not Applicable') ? (
                        <div style={{ margin: '5px 0 0 20px', color: 'var(--ink3)' }}>{Array.isArray(log.extracted_data.compliance_checklist) ? 'None specified.' : log.extracted_data.compliance_checklist}</div>
                      ) : (
                        <ul style={{ margin: '5px 0 0 0', paddingLeft: '20px', color: 'var(--ink2)' }}>
                          {Array.isArray(log.extracted_data.compliance_checklist) ? log.extracted_data.compliance_checklist.map((item, idx) => (
                            <li key={idx} style={{ marginBottom: '4px' }}>{item}</li>
                          )) : <li>{log.extracted_data.compliance_checklist}</li>}
                        </ul>
                      )}
                    </div>

                    <div>
                      <strong><i className="ti ti-alert-triangle" style={{color: '#EF4444'}}></i> Red Flags & Risks:</strong>
                      {(!log.extracted_data.red_flags || log.extracted_data.red_flags.length === 0 || log.extracted_data.red_flags === 'Unknown' || log.extracted_data.red_flags === 'Not Applicable') ? (
                        <div style={{ margin: '5px 0 0 20px', color: 'var(--ink3)' }}>{Array.isArray(log.extracted_data.red_flags) ? 'None specified.' : log.extracted_data.red_flags}</div>
                      ) : (
                        <ul style={{ margin: '5px 0 0 0', paddingLeft: '20px', color: '#EF4444' }}>
                          {Array.isArray(log.extracted_data.red_flags) ? log.extracted_data.red_flags.map((flag, idx) => (
                            <li key={idx} style={{ marginBottom: '4px' }}>{flag}</li>
                          )) : <li>{log.extracted_data.red_flags}</li>}
                        </ul>
                      )}
                    </div>
                  </div>

                </div>
              )}

              {log.status === 'error' && (
                <div style={{ color: '#DC2626', fontSize: '12px' }}>
                  Failed to parse document bundle: {log.extracted_data?.error || 'Unknown error'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Staging Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Tender Analysis">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="fg">
            <div className="fl">Tender Name</div>
            <input type="text" className="fi" value={tenderName} onChange={e => setTenderName(e.target.value)} placeholder="e.g. PRASA Rail Fence Upgrade" disabled={uploading} />
          </div>

          <div style={{ background: 'var(--surface)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--navy)', marginBottom: '10px' }}>Documents & Links</div>
            
            {/* List of staged items */}
            {stagedFiles.length === 0 && stagedLinks.length === 0 && (
              <div style={{ fontSize: '11px', color: 'var(--ink3)', fontStyle: 'italic', marginBottom: '15px' }}>No documents added yet.</div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
              {stagedFiles.map((f, i) => (
                <div key={`f-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface2)', padding: '8px 12px', borderRadius: '4px', fontSize: '12px' }}>
                  <span><i className="ti ti-file" style={{color: 'var(--gold)', marginRight: '6px'}}></i> {f.name}</span>
                  <i className="ti ti-trash" style={{color: '#EF4444', cursor: 'pointer'}} onClick={() => removeStagedFile(i)}></i>
                </div>
              ))}
              {stagedLinks.map((l, i) => (
                <div key={`l-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface2)', padding: '8px 12px', borderRadius: '4px', fontSize: '12px' }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><i className="ti ti-link" style={{color: '#3B82F6', marginRight: '6px'}}></i> {l}</span>
                  <i className="ti ti-trash" style={{color: '#EF4444', cursor: 'pointer', marginLeft: '10px'}} onClick={() => removeStagedLink(i)}></i>
                </div>
              ))}
            </div>

            {/* Add more controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <input type="file" ref={fileInputRef} style={{ display: 'none' }} multiple onChange={handleStageFiles} accept=".pdf,.txt,.docx,.xlsx,.xls,.csv" />
                <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  <i className="ti ti-upload"></i> Browse Files to Upload
                </button>
              </div>
              
              <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--ink3)' }}>— or —</div>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="text" className="fi" style={{ flex: 1 }} value={newLink} onChange={e => setNewLink(e.target.value)} placeholder="Paste a link (e.g. Google Drive, website)" disabled={uploading} />
                <button className="btn btn-outline" onClick={handleAddLink} disabled={uploading}>Add Link</button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button className="btn btn-outline" onClick={() => setIsModalOpen(false)} disabled={uploading}>Cancel</button>
            <button className="btn btn-gold" onClick={handleStartAnalysis} disabled={uploading}>
              {uploading ? 'Uploading & Starting...' : <><i className="ti ti-player-play"></i> Start Analysis</>}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Analysis">
        <p style={{ margin: '0 0 20px 0', color: 'var(--ink2)', lineHeight: 1.5 }}>
          Are you sure you want to permanently delete the analysis for <strong>{deleteTarget?.tender_title}</strong>? This action cannot be undone and any associated files will be removed from your vault.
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

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{ 
          position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)', 
          background: '#10B981', color: 'white', padding: '10px 20px', borderRadius: '30px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 9999, fontSize: '13px', 
          display: 'flex', alignItems: 'center', gap: '8px',
          animation: 'fadeInUp 0.3s ease forwards'
        }}>
          <i className="ti ti-check"></i> {toastMessage}
        </div>
      )}
    </div>
  );
}
