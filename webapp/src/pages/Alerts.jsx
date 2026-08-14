import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

const COMPANY_ID = 'default_company';

const SCRAPER_URL = import.meta.env.VITE_SCRAPER_URL || 'http://localhost:3001';

export default function Alerts() {
  const navigate = useNavigate();
  const [pref, setPref] = useState({ id: null, province: 'Gauteng', service_type: 'All Categories', cidb_grade: 'Grade 1', frequency: 'Instant (Pro)' });
  const [savingPref, setSavingPref] = useState(false);
  
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);


  // Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Pref
      const docRef = doc(db, 'companies', COMPANY_ID);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists() && docSnap.data().alert_preferences) {
        setPref(docSnap.data().alert_preferences);
      }
      
      // Fetch Alerts
      const alertsRef = collection(db, 'tender_alerts');
      const q = query(alertsRef, orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetchedAlerts = [];
      querySnapshot.forEach((doc) => {
        fetchedAlerts.push({ id: doc.id, ...doc.data() });
      });
      setAlerts(fetchedAlerts);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchAndSave = async () => {
    setSavingPref(true);
    try {
      const docRef = doc(db, 'companies', COMPANY_ID);
      const prefData = {
        province: pref.province,
        service_type: pref.service_type,
        cidb_grade: pref.cidb_grade,
        frequency: pref.frequency
      };
      await setDoc(docRef, { alert_preferences: prefData }, { merge: true });
      setPref(prefData);
      await handleRefreshAlerts(prefData);
    } catch(e) {
      console.error(e);
    } finally {
      setSavingPref(false);
    }
  };

  // Province label to EasyTenders slug mapping
  const PROVINCE_MAP = {
    'All': 'all', 'Gauteng': 'gauteng', 'Western Cape': 'western-cape',
    'KwaZulu-Natal': 'kwazulu-natal', 'Mpumalanga': 'mpumalanga',
    'Eastern Cape': 'eastern-cape', 'Northern Cape': 'northern-cape',
    'Limpopo': 'limpopo', 'North West': 'north-west', 'Free State': 'free-state'
  };
  const SERVICE_MAP = {
    'All Categories': 'any',
    'Advisory & Consulting': 'advisory-and-consulting-services',
    'Civil Engineering & Infrastructure': 'civil',
    'Cleaning & Facility Management': 'cleaning-and-facility-management',
    'Construction & Skilled Trades': 'construction-and-skilled-trades',
    'Digital Marketing & Media': 'digital-marketing-and-media-strategies',
    'Electrical Systems & Automation': 'electrical-systems-and-automation',
    'Engineering Consulting': 'engineering-consulting',
    'Financial, Legal & Banking': 'financial-legal-and-banking',
    'Healthcare & Medical': 'healthcare-and-medical-services',
    'Hospitality & Travel': 'hospitality-and-travel-services',
    'Human Resources & Training': 'human-resources-and-training',
    'Manufacturing & Production': 'manufacturing-and-production',
    'Materials Supply & Services': 'materials-supply-and-services',
    'Mechanical, Plant & Equipment': 'mechanical-plant-and-equipment',
    'Real Estate & Auctions': 'real-estate-auctions-and-general-services',
    'Security Systems & Fire Safety': 'security-systems-and-fire-safety-solutions',
    'Technology & Telecommunications': 'technology-and-telecommunications'
  };

  const handleRefreshAlerts = async (currentPref = null) => {
    setScraping(true);
    const activePref = currentPref || pref;
    try {
      const provinceSlugs = [PROVINCE_MAP[activePref.province] || 'all'];
      const industrySlugs = [SERVICE_MAP[activePref.service_type] || 'any'];

      const res = await fetch(`${SCRAPER_URL}/scrape`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provinces: provinceSlugs, industries: industrySlugs })
      });
      const result = await res.json();
      if (result.success) {
        showToast(`Found ${result.count} tenders (${result.inserted} new)`);
        await fetchData();
      } else {
        showToast('Scrape failed: ' + (result.error || 'Unknown error'));
      }
    } catch(e) {
      console.error(e);
      showToast('Could not reach scraper service. Is it running on port 3001?');
    } finally {
      setScraping(false);
    }
  };

  const toggleSaveAlert = async (alert, currentSaved) => {
    try {
      // Toggle state locally and in tender_alerts
      const alertRef = doc(db, 'tender_alerts', alert.id);
      await updateDoc(alertRef, { is_saved: !currentSaved });
      setAlerts(alerts.map(a => a.id === alert.id ? { ...a, is_saved: !currentSaved } : a));

      if (!currentSaved) {
        // Just got saved -> Add to tenders subcollection
        let scrapedDocs = alert.detail_url ? [{ type: 'link', url: alert.detail_url, name: 'Source Link' }] : [];
        let rfpCode = '';
        
        if (alert.detail_url) {
          try {
            const res = await fetch(`${SCRAPER_URL}/scrape/detail`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: alert.detail_url })
            });
            const result = await res.json();
            if (result.success && result.documents && result.documents.length > 0) {
              scrapedDocs = result.documents.map(d => ({ type: 'file', url: d.url, name: d.name }));
              if (result.sourceLink) {
                scrapedDocs.push({ type: 'link', url: result.sourceLink, name: 'Source Link' });
              }
            } else if (result.success && result.sourceLink) {
              scrapedDocs = [{ type: 'link', url: result.sourceLink, name: 'Source Link' }];
            }
            
            if (result.success && result.details && result.details.rfp_code) {
               rfpCode = result.details.rfp_code;
            }
          } catch (err) {
            console.error("Failed to fetch detail for documents:", err);
          }
        }

        const tendersRef = collection(db, 'companies', COMPANY_ID, 'tenders');
        const newTenderDoc = await addDoc(tendersRef, {
          title: alert.title,
          rfp_code: rfpCode,
          cidb_grade: alert.cidb_grade || 'Unknown',
          closing_date: alert.closing_date || null,
          source_type: 'alert',
          source_id: alert.id,
          stage: 'To Analyse',
          analysis_status: 'none',
          documents: scrapedDocs,
          created_at: new Date().toISOString()
        });
        
        // Add to project pipeline subcollection
        const pipelineRef = collection(db, 'companies', COMPANY_ID, 'project_pipeline');
        await addDoc(pipelineRef, {
          tender_id: newTenderDoc.id,
          stage: 'To Analyse',
          created_at: new Date().toISOString()
        });
        
        showToast("Saved to Project Pipeline");
      } else {
        // Just got unsaved -> Remove from tenders (cascades to pipeline manually)
        const tendersRef = collection(db, 'companies', COMPANY_ID, 'tenders');
        const qTenders = query(tendersRef, where('source_id', '==', alert.id));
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
    } catch (e) {
      console.error(e);
      showToast("Failed to update pipeline");
    }
  };

  const handleAnalyse = async (alert) => {
    // If not saved yet, save it first
    if (!alert.is_saved) {
      await toggleSaveAlert(alert, false);
    }
    // Find the saved tender and navigate
    try {
      const tendersRef = collection(db, 'companies', COMPANY_ID, 'tenders');
      const qTenders = query(tendersRef, where('source_id', '==', alert.id));
      const tenderSnaps = await getDocs(qTenders);
      if (!tenderSnaps.empty) {
        navigate(`/tender/${tenderSnaps.docs[0].id}`);
      } else {
        showToast("Error: Tender could not be found after saving.");
      }
    } catch (e) {
      console.error(e);
      showToast("Error navigating to tender.");
    }
  };

  // Apply client-side filtering unconditionally based on preferences
  const filteredAlerts = alerts.filter(alert => {
    let match = true;
    if (pref.province !== 'All') {
      // Alert province usually matches text (e.g. "Gauteng")
      if (!alert.province || alert.province.toLowerCase() !== pref.province.toLowerCase()) {
        match = false;
      }
    }
    if (pref.service_type !== 'All Categories') {
      const industrySlug = SERVICE_MAP[pref.service_type];
      // Alert industry contains the slug (e.g. "civil")
      if (alert.industry !== industrySlug) {
        match = false;
      }
    }
    return match;
  });

  return (
    <div className="page active" id="page-alerts">
      <div className="ph-row">
        <div className="ph">
          <h1>Tender Alerts</h1>
          <p>AI-powered alerts matched to JERNUAMBO FSG's profile — CIDB grade, services, province, and value range</p>
        </div>
      </div>

      <div className="card">
        <div className="ct"><i className="ti ti-search"></i> Search Criteria</div>
        <div className="g4" style={{marginBottom: '.625rem'}}>
          <div className="fg">
            <div className="fl">Province</div>
            <select className="fs" value={pref.province} onChange={e => setPref({...pref, province: e.target.value})}>
              {Object.keys(PROVINCE_MAP).map(prov => (
                <option key={prov} value={prov}>{prov === 'All' ? 'All Provinces' : prov}</option>
              ))}
            </select>
          </div>
          <div className="fg">
            <div className="fl">Industry</div>
            <select className="fs" value={pref.service_type} onChange={e => setPref({...pref, service_type: e.target.value})}>
              {Object.keys(SERVICE_MAP).map(svc => (
                <option key={svc} value={svc}>{svc}</option>
              ))}
            </select>
          </div>
          <div className="fg">
            <div className="fl">Frequency</div>
            <select className="fs" value="Manual" disabled>
              <option value="Manual">Manual refresh</option>
            </select>
          </div>
        </div>
        <button className="btn btn-green" style={{fontSize: '11px'}} onClick={handleSearchAndSave} disabled={savingPref || scraping}>
          <i className={savingPref || scraping ? "ti ti-loader" : "ti ti-search"}></i> {savingPref || scraping ? 'Searching...' : 'Search Tenders'}
        </button>
      </div>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--ink3)' }}>Loading active tenders...</div>
      ) : filteredAlerts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--ink3)' }}>
          <i className="ti ti-bell-off" style={{ fontSize: '32px', marginBottom: '10px', color: 'var(--ink4)' }}></i>
          <div>No active tenders match your current preferences.</div>
          <div style={{ fontSize: '11px', marginTop: '5px' }}>Try broadening your search criteria.</div>
        </div>
      ) : (
        filteredAlerts.map(alert => (
          <div className={`alert-item ${alert.is_new ? 'new' : ''}`} key={alert.id}>
            {alert.is_new && <div className="alert-dot new"></div>}
            <div style={{flex: 1}}>
              <div className="alert-title">{alert.title}{alert.company ? ` — ${alert.company}` : (alert.issuer ? ` — ${alert.issuer}` : '')}</div>
              <div className="alert-meta" style={{marginBottom: '3px'}}>
                {alert.tender_number && <span className="badge bna">{alert.tender_number}</span>}
                {alert.province && <span className="badge bna">{alert.province}</span>}
                {alert.closing_date_text ? (
                  <span style={{color: '#EF4444', fontWeight: 600}}>{alert.closing_date_text}</span>
                ) : alert.closing_date ? (
                  <span style={{color: '#EF4444', fontWeight: 600}}>
                    Closes {new Date(alert.closing_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                ) : null}
              </div>
              {alert.detail_url && (
                <div style={{fontSize: '9.5px', color: 'var(--ink3)', marginTop: '2px'}}>
                  <a href={alert.detail_url} target="_blank" rel="noreferrer" style={{color: 'var(--gold)', textDecoration: 'none'}}>
                    <i className="ti ti-external-link" style={{fontSize: '10px'}}></i> View on EasyTenders
                  </a>
                </div>
              )}
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-end', flexShrink: 0}}>
              <button className="btn btn-navy" style={{fontSize: '10px', padding: '4px 8px'}} onClick={() => handleAnalyse(alert)}>
                <i className="ti ti-brain"></i> Analyse
              </button>
              <button 
                className={`btn ${alert.is_saved ? 'btn-green' : 'btn-outline'}`} 
                style={{fontSize: '10px', padding: '4px 8px'}} 
                onClick={() => toggleSaveAlert(alert, alert.is_saved)}
              >
                <i className={alert.is_saved ? "ti ti-bookmark-filled" : "ti ti-bookmark"}></i> {alert.is_saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        ))
      )}
      
      <div className="card" style={{background: 'rgba(26,58,92,.04)', border: '1.5px dashed var(--gold)', textAlign: 'center', padding: '1.25rem', marginTop: '20px'}}>
        <div style={{fontSize: '13px', fontWeight: 700, color: 'var(--navy)', marginBottom: '4px'}}>
          <i className="ti ti-lock" style={{color: 'var(--gold)'}}></i> Unlock unlimited alerts
        </div>
        <div style={{fontSize: '11.5px', color: 'var(--ink3)', marginBottom: '.75rem'}}>
          Free plan: 3 alerts/week. Pro: instant alerts across eTenders, GPG, DPW, municipalities, City Power, Eskom, SANRAL.
        </div>
        <button className="btn btn-gold" onClick={() => navigate('/subscriptions')}>
          <i className="ti ti-crown"></i> View subscription plans
        </button>
      </div>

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
