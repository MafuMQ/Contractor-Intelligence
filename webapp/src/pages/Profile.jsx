import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { VAULT_TYPES, PROFILE_FIELDS, EMPTY_VAULT, EMPTY_PROFILE } from '../lib/companyData';

import { useAuth } from '../contexts/AuthContext';

export default function Profile() {
  const { companyId } = useAuth();
  const [activeTab, setActiveTab] = useState('details');
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [vaultData, setVaultData] = useState(EMPTY_VAULT);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        const docRef = doc(db, 'companies', companyId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.company_profile) {
            setProfile(data.company_profile);
          }
          if (data.company_vault) {
            setVaultData(data.company_vault);
          }
        }
      } catch (error) {
        console.error('Unexpected error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const updateProfile = (id, val) => {
    setProfile(prev => ({ ...prev, [id]: val }));
  };

  const updateVault = (id, field, val) => {
    setVaultData(prev => ({ ...prev, [id]: { ...prev[id], [field]: val } }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage('');
      
      const docRef = doc(db, 'companies', companyId);
      await setDoc(docRef, { 
        company_profile: profile,
        company_vault: vaultData,
        updated_at: new Date().toISOString()
      }, { merge: true });

      setMessage('Changes saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving profile:', error.message);
      setMessage('Failed to save changes: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { key: 'details', label: 'Company Details', icon: 'ti-id-badge-2' },
    { key: 'vault', label: 'Document Vault', icon: 'ti-lock-square' },
    { key: 'brand', label: 'Brand Identity', icon: 'ti-shield-check' }
  ];

  if (loading) {
    return <div className="page active" id="page-profile"><div className="ph"><h1>Loading Profile...</h1></div></div>;
  }

  return (
    <div className="page active" id="page-profile">
      <div className="ph-row">
        <div className="ph">
          <h1>Company Profile</h1>
          <p>{profile.companyName || 'Your Company'} — {profile.regNo ? `Reg. ${profile.regNo}` : 'Update your registration number'}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn btn-green" onClick={handleSave} disabled={saving}>
            <i className="ti ti-device-floppy"></i> {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>
      
      {message && (
        <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', background: message.includes('Failed') ? '#ff4d4f' : '#1E6B3C', color: 'white', fontSize: '12px' }}>
          {message}
        </div>
      )}

      {/* Tab Bar */}
      <div className="tab-bar" style={{ flexWrap: 'wrap', marginBottom: '1rem' }}>
        {tabs.map(t => (
          <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
            <i className={`ti ${t.icon}`}></i> {t.label}
          </button>
        ))}
      </div>

      <div className="g2">
        {/* ══ COMPANY DETAILS ══ */}
        {activeTab === 'details' && (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="ct">
              <i className="ti ti-id-badge-2"></i> Company details — the single source for every tender form
            </div>
            <div className="pf-grid">
              {PROFILE_FIELDS.map((f, i) => {
                if (f.sec) return <div key={i} className="pf-sec">{f.sec}</div>;
                return (
                  <div key={f.id} className="fg">
                    <div className="fl">{f.label}</div>
                    <input className="fi" id={`pf-${f.id}`} placeholder={f.ph} value={profile[f.id] || ''} onChange={e => updateProfile(f.id, e.target.value)} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ VAULT ══ */}
        {activeTab === 'vault' && (
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'linear-gradient(135deg,#0F2540,#1A3A5C)', border: '1px solid rgba(201,168,76,.25)', borderRadius: 'var(--r-lg)', padding: '1rem 1.2rem', marginBottom: '1rem' }}>
              <i className="ti ti-lock-square" style={{ fontSize: 24, color: 'var(--gold)', flexShrink: 0 }}></i>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: 'white' }}>Your Company Document Vault</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', lineHeight: 1.5 }}>
                  Store your company's tender documents once — COIDA, SARS PIN, CIDB, CSD, B-BBEE and more. The Tender Form Filler™ pulls from this vault to tell anyone on your team exactly what to write on tender forms. Documents are private to your account.
                </div>
              </div>
            </div>
            <div className="card">
              <div className="ct">
                <i className="ti ti-folder-check"></i> Vault documents
                <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink3)' }} id="vault-count">
                  {VAULT_TYPES.filter(t => vaultData[t.id]?.num || vaultData[t.id]?.fileName).length} of {VAULT_TYPES.length} documents in vault
                </span>
              </div>
              {VAULT_TYPES.map(t => {
                const d = vaultData[t.id] || {};
                const has = !!(d.num || d.fileName);
                return (
                  <div key={t.id} className="vault-row">
                    <div className={`vault-ic ${has ? 'have' : 'miss'}`}><i className={`ti ${t.icon}`}></i></div>
                    <div style={{ flex: 1, minWidth: 190 }}>
                      <div className="vault-nm">{t.name}</div>
                      <div className="vault-sub">
                        {d.fileName ? <><i className="ti ti-paperclip"></i> {d.fileName}</> : (has ? 'Reference captured' : 'Not yet in vault')}
                        {d.expiry && ` · expires ${d.expiry}`}
                      </div>
                    </div>
                    <div className="vault-inputs">
                      {t.numLabel && (
                        <input type="text" placeholder={t.numLabel} value={d.num || ''} onChange={e => updateVault(t.id, 'num', e.target.value)} />
                      )}
                      {t.expiry && (
                        <input type="date" className="vdate" value={d.expiry || ''} onChange={e => updateVault(t.id, 'expiry', e.target.value)} />
                      )}
                      <button className="btn btn-outline" style={{ fontSize: 9.5, padding: '4px 9px' }}>
                        <i className="ti ti-paperclip"></i> {d.fileName ? 'Replace' : 'Attach'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--ink4)', textAlign: 'center', marginTop: '.25rem' }}>
              <i className="ti ti-info-circle"></i> Vault entries save on this device (and to your account once authenticated). Add each document's reference number — that's what the Form Filler writes onto tender forms.
            </div>
          </div>
        )}

        {/* ══ BRAND IDENTITY ══ */}
        {activeTab === 'brand' && (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="ct"><i className="ti ti-shield-check"></i> Brand identity</div>
            <div style={{background: 'var(--navy)', borderRadius: 'var(--r-lg)', padding: '1.125rem', marginBottom: '.75rem', textAlign: 'center'}}>
              <div style={{fontSize: '14px', fontWeight: 800, color: 'white', letterSpacing: '.03em'}}>CONTRACTOR <span style={{color: 'var(--gold)'}}>INTELLIGENCE</span> SA</div>
              <div style={{fontSize: '9px', color: 'rgba(255,255,255,.45)', letterSpacing: '.08em', textTransform: 'uppercase', marginTop: '3px'}}>A Jernuambo Facilities Service Group Technology</div>
              <div style={{fontSize: '8px', fontWeight: 700, color: 'var(--gold)', letterSpacing: '.08em', textTransform: 'uppercase', marginTop: '8px', lineHeight: 1.7}}>RESTORING PRIDE. BUILDING LEGACIES. CHANGING LIVES.</div>
              <div style={{fontSize: '8px', color: 'rgba(255,255,255,.35)', marginTop: '4px'}}>Reg. 2026/278108/07 · 100% Black-Owned</div>
            </div>
            <div className="tricolour"></div>
            <table className="rt" style={{fontSize: '11px', marginTop: '.625rem'}}>
              <thead><tr><th>Brand element</th><th>Value</th></tr></thead>
              <tbody>
                <tr><td>Deep Navy</td><td><span style={{display: 'inline-block', width: '10px', height: '10px', background: '#1A3A5C', borderRadius: '2px', verticalAlign: 'middle', marginRight: '4px'}}></span>#1A3A5C</td></tr>
                <tr><td>Heritage Green</td><td><span style={{display: 'inline-block', width: '10px', height: '10px', background: '#1E6B3C', borderRadius: '2px', verticalAlign: 'middle', marginRight: '4px'}}></span>#1E6B3C</td></tr>
                <tr><td>Legacy Gold</td><td><span style={{display: 'inline-block', width: '10px', height: '10px', background: '#C9A84C', borderRadius: '2px', verticalAlign: 'middle', marginRight: '4px'}}></span>#C9A84C</td></tr>
                <tr><td>Typography</td><td>Montserrat (all weights)</td></tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
