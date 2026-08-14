import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';

import { useAuth } from '../contexts/AuthContext';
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

export default function TenderDetail() {
  const { companyId } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);

  // Document staging state
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [stagedFiles, setStagedFiles] = useState([]);
  const [stagedLinks, setStagedLinks] = useState([]);
  const [newLink, setNewLink] = useState('');
  const [uploading, setUploading] = useState(false);

  const [alertMessage, setAlertMessage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchTender();
    // Set up polling for analysis state if it's processing
    const interval = setInterval(() => {
      if (tender?.analysis_status === 'processing') {
        fetchTender(false);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [id, tender?.analysis_status]);

  const fetchTender = async (showLoad = true) => {
    if (showLoad) setLoading(true);
    try {
      const docRef = doc(db, 'companies', companyId, 'tenders', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setTender({ id: docSnap.id, ...docSnap.data() });
      } else {
        setAlertMessage("Tender not found.");
      }
    } catch(err) {
      console.error(err);
      setAlertMessage("Error loading tender.");
    } finally {
      if (showLoad) setLoading(false);
    }
  };

  const fileToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const analyzeTender = async (tenderId, documents) => {
    try {
      const AI_MIDDLEWARE_URL = import.meta.env.VITE_AI_MIDDLEWARE_URL;
      if (!AI_MIDDLEWARE_URL) throw new Error("VITE_AI_MIDDLEWARE_URL is missing in .env");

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
      const linkUrls = documents.filter(d => d.type === 'link' || (d.type === 'file' && d.url && !d.path)).map(d => d.url);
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
              if (mime.includes('octet-stream')) {
                if (linkUrl.toLowerCase().includes('.txt')) mime = 'text/plain';
                else mime = 'application/pdf';
              }
              if (mime.includes('pdf')) mime = 'application/pdf';
              parts.push({ inlineData: { mimeType: mime, data: proxyData.base64 } });
            }
          }
        } catch (err) {
          console.warn("Proxy fetch error for", linkUrl, err);
        }
      }

      // Fetch all files
      const files = documents.filter(d => d.type === 'file' && d.path);
      for (const file of files) {
        const storageRef = ref(storage, file.path);
        const urlData = await getDownloadURL(storageRef);
        const response = await fetch(urlData);
        const blob = await response.blob();
        const fileNameLower = file.name.toLowerCase();
        
        if (fileNameLower.endsWith('.xlsx') || fileNameLower.endsWith('.xls') || fileNameLower.endsWith('.csv')) {
          const arrayBuffer = await blob.arrayBuffer();
          const workbook = XLSX.read(arrayBuffer, { type: 'array' });
          let combinedCsv = `\n\n--- Spreadsheet Context (${file.name}) ---\n`;
          for (const sheetName of workbook.SheetNames) {
            combinedCsv += `\nSheet: ${sheetName}\n`;
            combinedCsv += XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
          }
          parts.push({ text: combinedCsv });
        } else if (fileNameLower.endsWith('.docx')) {
          const arrayBuffer = await blob.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          parts.push({ text: `\n\n--- Document Context (${file.name}) ---\n${result.value}` });
        } else {
          const base64 = await fileToBase64(blob);
          const mimeType = blob.type || (fileNameLower.endsWith('.txt') ? 'text/plain' : 'application/pdf');
          parts.push({ inlineData: { mimeType, data: base64 } });
        }
      }

      const geminiRes = await fetch(`${AI_MIDDLEWARE_URL}/api/analyze`, {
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

      const logRef = doc(db, 'companies', companyId, 'tenders', tenderId);
      await updateDoc(logRef, {
        analysis_status: 'completed',
        extracted_data: extractedJson,
        updated_at: new Date().toISOString()
      });
      fetchTender(false);

    } catch (err) {
      console.error("AI Analysis failed:", err);
      const logRef = doc(db, 'companies', companyId, 'tenders', tenderId);
      await updateDoc(logRef, {
        analysis_status: 'error',
        extracted_data: { error: err.message },
        updated_at: new Date().toISOString()
      });
      fetchTender(false);
    }
  };

  const handleStageFiles = (e) => {
    const files = Array.from(e.target.files);
    setStagedFiles(prev => [...prev, ...files]);
    e.target.value = '';
  };

  const handleAddLink = () => {
    if (newLink.trim()) {
      setStagedLinks(prev => [...prev, newLink.trim()]);
      setNewLink('');
    }
  };

  const handleStartAnalysis = async () => {
    if (stagedFiles.length === 0 && stagedLinks.length === 0 && (!tender.documents || tender.documents.length === 0)) {
      setAlertMessage("Please add at least one document or link to analyze.");
      return;
    }

    setUploading(true);
    try {
      let documentRecords = tender.documents || [];
      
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

      // Update Tender DB
      const tenderRef = doc(db, 'companies', companyId, 'tenders', tender.id);
      await updateDoc(tenderRef, {
        documents: documentRecords,
        analysis_status: 'processing',
        updated_at: new Date().toISOString()
      });

      setStagedFiles([]);
      setStagedLinks([]);
      setIsDocModalOpen(false);
      fetchTender(false);
      
      // Kick off analysis async
      analyzeTender(tender.id, documentRecords);
    } catch (err) {
      console.error(err);
      setAlertMessage("Failed to start analysis: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRedo = async () => {
    if (!tender.documents || tender.documents.length === 0) {
      setAlertMessage("No documents attached to analyze.");
      return;
    }
    const logRef = doc(db, 'companies', companyId, 'tenders', tender.id);
    await updateDoc(logRef, { analysis_status: 'processing', extracted_data: null });
    fetchTender(false);
    analyzeTender(tender.id, tender.documents);
  };

  const handleDeleteDocument = async (idx) => {
    if (!window.confirm("Are you sure you want to remove this document?")) return;
    try {
      const docToRemove = tender.documents[idx];
      if (docToRemove.type === 'file' && docToRemove.path) {
        const storageRef = ref(storage, docToRemove.path);
        await deleteObject(storageRef).catch(e => console.error("Storage delete error", e));
      }
      
      const updatedDocs = tender.documents.filter((_, i) => i !== idx);
      const tenderRef = doc(db, 'companies', companyId, 'tenders', tender.id);
      await updateDoc(tenderRef, { documents: updatedDocs });
      fetchTender(false);
    } catch (err) {
      console.error(err);
      setAlertMessage("Failed to remove document");
    }
  };

  const updateTitle = async (newTitle) => {
    if (!newTitle.trim()) return;
    try {
      const tenderRef = doc(db, 'companies', companyId, 'tenders', tender.id);
      await updateDoc(tenderRef, { title: newTitle.trim() });
      setTender({...tender, title: newTitle.trim()});
    } catch(err) {
      console.error(err);
    }
  };

  if (loading) return <div className="page active"><div style={{padding:'40px',textAlign:'center'}}>Loading Tender...</div></div>;
  if (!tender) return <div className="page active"><div style={{padding:'40px',textAlign:'center'}}>Tender Not Found</div></div>;

  return (
    <div className="page active" id="page-tender-detail">
      <div className="ph-row" style={{marginBottom: '10px'}}>
        <div style={{display: 'flex', alignItems: 'flex-start', gap: '15px', flex: 1}}>
          <button className="btn btn-outline" onClick={() => navigate('/tender')} style={{padding: '6px 12px', flexShrink: 0, marginTop: '2px'}}>
            <i className="ti ti-arrow-left"></i> Back
          </button>
          <div className="ph" style={{margin: 0, flex: 1}}>
            <textarea 
              className="fi" 
              style={{
                fontSize: '24px', 
                fontWeight: 700, 
                padding: 0, 
                border: 'none', 
                background: 'transparent', 
                width: '100%', 
                color: 'var(--navy)',
                resize: 'none',
                overflow: 'hidden',
                lineHeight: '1.2'
              }}
              defaultValue={tender.title}
              onBlur={(e) => updateTitle(e.target.value)}
              placeholder="Tender Name"
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
              ref={(el) => {
                if (el) {
                  setTimeout(() => {
                    el.style.height = 'auto';
                    el.style.height = el.scrollHeight + 'px';
                  }, 0);
                }
              }}
            />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
          {tender.analysis_status === 'processing' ? (
             <span className="badge bna" style={{ background: '#FEF3C7', color: '#D97706', padding: '6px 12px' }}>
               <i className="ti ti-loader" style={{ animation: 'spin 2s linear infinite' }}></i> AI Analyzing...
             </span>
          ) : (
             <>
               <button className="btn btn-outline" onClick={handleRedo} title="Redo AI Analysis" disabled={!tender.documents?.length}>
                 <i className="ti ti-refresh"></i> Redo Analysis
               </button>
               <button className="btn btn-gold" onClick={() => setIsDocModalOpen(true)}>
                 <i className="ti ti-file-plus"></i> Manage Documents
               </button>
             </>
          )}
        </div>
      </div>
      
      <div style={{display: 'flex', gap: '10px', marginBottom: '20px', alignItems: 'center'}}>
        <span className="badge bna" style={{padding: '4px 8px'}}><i className="ti ti-tag"></i> {tender.stage || 'To Analyse'}</span>
        {tender.source_type === 'alert' && <span className="badge bgo" style={{padding: '4px 8px'}}><i className="ti ti-bolt"></i> Auto-Alert</span>}
        <span style={{fontSize: '12px', color: 'var(--ink3)'}}>Created {new Date(tender.created_at).toLocaleDateString()}</span>
      </div>

      <div className="tricolour" style={{marginBottom: '20px'}}></div>

      {tender.analysis_status === 'processing' && (
        <div className="card" style={{ background: 'var(--surface2)', padding: '20px', borderRadius: '6px', color: 'var(--ink2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ flex: 1, height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
               <div style={{ width: '50%', height: '100%', background: 'var(--gold)', animation: 'pulse 1.5s infinite' }}></div>
            </div>
          </div>
          <div style={{ marginTop: '15px', fontWeight: 500 }}>Reading documents, consolidating context, identifying scope, and extracting red flags...</div>
        </div>
      )}

      {tender.analysis_status === 'error' && (
        <div className="card" style={{ color: '#DC2626', border: '1px solid #FCA5A5', background: '#FEF2F2' }}>
          <h4>Analysis Failed</h4>
          <p>{tender.extracted_data?.error || 'Unknown error occurred during analysis.'}</p>
        </div>
      )}

      {(!tender.analysis_status || tender.analysis_status === 'none') && (
         <div className="card" style={{textAlign: 'center', padding: '40px', color: 'var(--ink3)'}}>
           <i className="ti ti-robot" style={{fontSize: '48px', marginBottom: '15px', color: 'var(--border-strong)'}}></i>
           <h3>No Analysis Yet</h3>
           <p>Add documents and start the AI analysis to extract scope, compliance, and risks.</p>
           <button className="btn btn-outline" onClick={() => setIsDocModalOpen(true)}>Add Documents & Analyse</button>
         </div>
      )}

      {tender.analysis_status === 'completed' && tender.extracted_data && (
        <div className="card">
          <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Top Row: Meta Information */}
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div style={{ background: 'var(--surface2)', padding: '12px 15px', borderRadius: '6px', borderLeft: '4px solid var(--navy)', flex: '1 1 200px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--ink3)', fontWeight: 700, marginBottom: '4px' }}>RFP Code</div>
                <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '16px' }}>{tender.extracted_data.rfp_code || 'Unknown'}</div>
              </div>
              <div style={{ background: 'var(--surface2)', padding: '12px 15px', borderRadius: '6px', borderLeft: '4px solid var(--gold)', flex: '1 1 120px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--ink3)', fontWeight: 700, marginBottom: '4px' }}>Required CIDB</div>
                <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '16px' }}>{tender.extracted_data.cidb_grade || 'Unknown'}</div>
              </div>
              <div style={{ background: 'var(--surface2)', padding: '12px 15px', borderRadius: '6px', borderLeft: '4px solid var(--navy)', flex: '1 1 200px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--ink3)', fontWeight: 700, marginBottom: '4px' }}>Department</div>
                <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '16px' }}>{tender.extracted_data.department || 'Unknown'}</div>
              </div>
            </div>

            {/* Bid Description & Scope & Location */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <strong style={{color: 'var(--navy)'}}><i className="ti ti-file-description"></i> Bid Description:</strong> {tender.extracted_data.bid_description || 'Unknown'}
              </div>
              <div>
                <strong style={{color: 'var(--navy)'}}><i className="ti ti-target"></i> Scope:</strong> {tender.extracted_data.scope || 'Unknown'}
              </div>
              <div>
                <strong style={{color: 'var(--navy)'}}><i className="ti ti-map-pin"></i> Location:</strong> {tender.extracted_data.location || 'Unknown'}
              </div>
            </div>

            {/* Dates */}
            <div style={{ display: 'flex', gap: '30px', background: 'var(--surface)', padding: '15px 20px', borderRadius: '6px', border: '1px solid var(--border)' }}>
              <div><strong style={{color: 'var(--navy)'}}><i className="ti ti-calendar-event"></i> Opening Date:</strong> <span style={{color: 'var(--ink2)', marginLeft: '8px'}}>{tender.extracted_data.opening_date || 'Unknown'}</span></div>
              <div><strong style={{color: 'var(--navy)'}}><i className="ti ti-calendar-off"></i> Closing Date:</strong> <span style={{color: '#EF4444', fontWeight: 600, marginLeft: '8px'}}>{tender.extracted_data.closing_date || 'Unknown'}</span></div>
            </div>

            {/* Briefing Session & Contact */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
              <div style={{ background: 'var(--surface2)', padding: '15px', borderRadius: '6px' }}>
                <div style={{ fontWeight: 700, marginBottom: '10px', color: 'var(--navy)', fontSize: '14px' }}><i className="ti ti-users"></i> Briefing Session</div>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <span className="badge bna" style={{ background: 'white' }}>Session: {tender.extracted_data.briefing_session || 'Unknown'}</span>
                  <span className="badge bna" style={{ background: 'white' }}>Compulsory: {tender.extracted_data.compulsory_briefing || 'Unknown'}</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--ink2)' }}>{tender.extracted_data.briefing_details || 'Unknown'}</div>
              </div>
              
              <div style={{ background: 'var(--surface2)', padding: '15px', borderRadius: '6px' }}>
                <div style={{ fontWeight: 700, marginBottom: '10px', color: 'var(--navy)', fontSize: '14px' }}><i className="ti ti-user-scan"></i> Enquiries / Contact</div>
                <div style={{ fontSize: '13px', color: 'var(--ink2)' }}>
                  {(!tender.extracted_data.contact_person || tender.extracted_data.contact_person.length === 0 || tender.extracted_data.contact_person === 'Unknown' || tender.extracted_data.contact_person === 'Not Applicable') ? (
                    <span>{tender.extracted_data.contact_person || 'Unknown'}</span>
                  ) : (
                    <ul style={{ margin: '0', paddingLeft: '20px' }}>
                      {Array.isArray(tender.extracted_data.contact_person) 
                        ? tender.extracted_data.contact_person.map((item, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{item}</li>)
                        : typeof tender.extracted_data.contact_person === 'string' 
                          ? tender.extracted_data.contact_person.split(';').map((item, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{item.trim()}</li>)
                          : <li>{tender.extracted_data.contact_person}</li>
                      }
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Special Conditions */}
            <div style={{background: 'var(--surface)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border)'}}>
              <strong style={{color: 'var(--navy)', fontSize: '14px'}}><i className="ti ti-alert-circle" style={{color: '#F59E0B'}}></i> Special Conditions:</strong>
              {(!tender.extracted_data.special_conditions || tender.extracted_data.special_conditions.length === 0 || tender.extracted_data.special_conditions === 'Unknown' || tender.extracted_data.special_conditions === 'Not Applicable') ? (
                <div style={{ margin: '8px 0 0 20px', color: 'var(--ink3)' }}>{Array.isArray(tender.extracted_data.special_conditions) ? 'None specified.' : tender.extracted_data.special_conditions}</div>
              ) : (
                <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', color: 'var(--ink2)' }}>
                  {Array.isArray(tender.extracted_data.special_conditions) ? tender.extracted_data.special_conditions.map((cond, idx) => (
                    <li key={idx} style={{ marginBottom: '6px' }}>{cond}</li>
                  )) : <li>{tender.extracted_data.special_conditions}</li>}
                </ul>
              )}
            </div>

            {/* Compliance & Red Flags */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
              <div style={{background: 'var(--surface)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border)'}}>
                <strong style={{color: 'var(--navy)', fontSize: '14px'}}><i className="ti ti-checkbox" style={{color: '#10B981'}}></i> Compliance Checklist:</strong>
                {(!tender.extracted_data.compliance_checklist || tender.extracted_data.compliance_checklist.length === 0 || tender.extracted_data.compliance_checklist === 'Unknown' || tender.extracted_data.compliance_checklist === 'Not Applicable') ? (
                  <div style={{ margin: '8px 0 0 20px', color: 'var(--ink3)' }}>{Array.isArray(tender.extracted_data.compliance_checklist) ? 'None specified.' : tender.extracted_data.compliance_checklist}</div>
                ) : (
                  <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', color: 'var(--ink2)' }}>
                    {Array.isArray(tender.extracted_data.compliance_checklist) ? tender.extracted_data.compliance_checklist.map((item, idx) => (
                      <li key={idx} style={{ marginBottom: '6px' }}>{item}</li>
                    )) : <li>{tender.extracted_data.compliance_checklist}</li>}
                  </ul>
                )}
              </div>

              <div style={{background: '#FEF2F2', padding: '15px', borderRadius: '6px', border: '1px solid #FCA5A5'}}>
                <strong style={{color: '#DC2626', fontSize: '14px'}}><i className="ti ti-alert-triangle"></i> Red Flags & Risks:</strong>
                {(!tender.extracted_data.red_flags || tender.extracted_data.red_flags.length === 0 || tender.extracted_data.red_flags === 'Unknown' || tender.extracted_data.red_flags === 'Not Applicable') ? (
                  <div style={{ margin: '8px 0 0 20px', color: '#EF4444' }}>{Array.isArray(tender.extracted_data.red_flags) ? 'None specified.' : tender.extracted_data.red_flags}</div>
                ) : (
                  <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', color: '#DC2626' }}>
                    {Array.isArray(tender.extracted_data.red_flags) ? tender.extracted_data.red_flags.map((flag, idx) => (
                      <li key={idx} style={{ marginBottom: '6px' }}>{flag}</li>
                    )) : <li>{tender.extracted_data.red_flags}</li>}
                  </ul>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Staging/Documents Modal */}
      <Modal isOpen={isDocModalOpen} onClose={() => setIsDocModalOpen(false)} title="Manage Documents & Analyze">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ background: 'var(--surface)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--navy)', marginBottom: '10px' }}>Current Documents</div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
              {(!tender.documents || tender.documents.length === 0) && stagedFiles.length === 0 && stagedLinks.length === 0 && (
                <div style={{ fontSize: '11px', color: 'var(--ink3)', fontStyle: 'italic' }}>No documents attached.</div>
              )}
              
              {tender.documents?.map((d, i) => (
                <div key={`d-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface2)', padding: '8px 12px', borderRadius: '4px', fontSize: '12px' }}>
                  {d.type === 'file' ? (
                     <span><i className="ti ti-file" style={{color: 'var(--gold)', marginRight: '6px'}}></i> {d.name}</span>
                  ) : (
                     <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><i className="ti ti-link" style={{color: '#3B82F6', marginRight: '6px'}}></i> {d.url}</span>
                  )}
                  <i className="ti ti-trash" style={{color: '#EF4444', cursor: 'pointer', marginLeft: '10px'}} onClick={() => handleDeleteDocument(i)}></i>
                </div>
              ))}
              
              {stagedFiles.map((f, i) => (
                <div key={`f-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F0FDF4', padding: '8px 12px', borderRadius: '4px', fontSize: '12px', border: '1px solid #BBF7D0' }}>
                  <span><i className="ti ti-file" style={{color: 'var(--gold)', marginRight: '6px'}}></i> {f.name} (Ready to add)</span>
                  <i className="ti ti-trash" style={{color: '#EF4444', cursor: 'pointer'}} onClick={() => setStagedFiles(prev => prev.filter((_, idx) => idx !== i))}></i>
                </div>
              ))}
              {stagedLinks.map((l, i) => (
                <div key={`l-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F0FDF4', padding: '8px 12px', borderRadius: '4px', fontSize: '12px', border: '1px solid #BBF7D0' }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><i className="ti ti-link" style={{color: '#3B82F6', marginRight: '6px'}}></i> {l} (Ready to add)</span>
                  <i className="ti ti-trash" style={{color: '#EF4444', cursor: 'pointer', marginLeft: '10px'}} onClick={() => setStagedLinks(prev => prev.filter((_, idx) => idx !== i))}></i>
                </div>
              ))}
            </div>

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
            <button className="btn btn-outline" onClick={() => setIsDocModalOpen(false)} disabled={uploading}>Cancel</button>
            <button className="btn btn-gold" onClick={handleStartAnalysis} disabled={uploading}>
              {uploading ? 'Processing...' : <><i className="ti ti-player-play"></i> Save & Analyze</>}
            </button>
          </div>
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
