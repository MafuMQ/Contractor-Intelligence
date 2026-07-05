import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Profile() {
  const [profile, setProfile] = useState({
    company_name: 'JERNUAMBO Facilities Service Group (Pty) Ltd',
    registration_number: '2026/278108/07',
    director: 'Luthando Mngqundaniso',
    bbbee_status: 'EME Level 1 · 100% Black-Owned',
    province: 'Gauteng',
    cidb_grade: 'Grade 1 CE / GB / EP',
    website: 'www.jernuambofsg.co.za',
    email: 'info@jernuambofsg.co.za',
    services_portfolio: 'Civil construction · Facilities management · Cleaning & hygiene · Security services · Catering & food services · Electrical installations (City Power contractor) · Plumbing & drainage · HVAC & air conditioning · Landscaping · Pest control · Structural repairs · Handyman & minor works'
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        // Assuming there is only 1 profile record we care about right now
        const { data, error } = await supabase
          .from('company_profile')
          .select('*')
          .limit(1)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
        }

        if (data) {
          setProfile(data);
        }
      } catch (error) {
        console.error('Unexpected error:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage('');
      
      let response;
      if (profile.id) {
        response = await supabase
          .from('company_profile')
          .update({
            company_name: profile.company_name,
            registration_number: profile.registration_number,
            director: profile.director,
            bbbee_status: profile.bbbee_status,
            province: profile.province,
            cidb_grade: profile.cidb_grade,
            website: profile.website,
            email: profile.email,
            services_portfolio: profile.services_portfolio,
            updated_at: new Date().toISOString(),
          })
          .eq('id', profile.id);
      } else {
        response = await supabase
          .from('company_profile')
          .insert([{
            company_name: profile.company_name,
            registration_number: profile.registration_number,
            director: profile.director,
            bbbee_status: profile.bbbee_status,
            province: profile.province,
            cidb_grade: profile.cidb_grade,
            website: profile.website,
            email: profile.email,
            services_portfolio: profile.services_portfolio,
          }])
          .select();
        
        if (response.data && response.data.length > 0) {
          setProfile(response.data[0]);
        }
      }

      if (response.error) throw response.error;
      setMessage('Profile saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving profile:', error.message);
      setMessage('Failed to save profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page active" id="page-profile"><div className="ph"><h1>Loading Profile...</h1></div></div>;
  }

  return (
    <div className="page active" id="page-profile">
      <div className="ph">
        <h1>Company Profile</h1>
        <p>{profile.company_name} — Reg. {profile.registration_number}</p>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>
      
      {message && (
        <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', background: message.includes('Failed') ? '#ff4d4f' : '#1E6B3C', color: 'white', fontSize: '12px' }}>
          {message}
        </div>
      )}

      <div className="g2">
        <div className="card">
          <div className="ct"><i className="ti ti-building"></i> {profile.company_name} — company details</div>
          <div className="fr">
            <div className="fg"><div className="fl">Company name</div><input className="fi" name="company_name" value={profile.company_name || ''} onChange={handleChange} /></div>
            <div className="fg"><div className="fl">Registration number</div><input className="fi" name="registration_number" value={profile.registration_number || ''} onChange={handleChange} /></div>
          </div>
          <div className="fr">
            <div className="fg"><div className="fl">Director</div><input className="fi" name="director" value={profile.director || ''} onChange={handleChange} /></div>
            <div className="fg"><div className="fl">B-BBEE status</div><input className="fi" name="bbbee_status" value={profile.bbbee_status || ''} onChange={handleChange} /></div>
          </div>
          <div className="fr">
            <div className="fg">
              <div className="fl">Province</div>
              <select className="fs" name="province" value={profile.province || ''} onChange={handleChange}>
                <option value="Gauteng">Gauteng</option>
                <option value="Western Cape">Western Cape</option>
                <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                <option value="Eastern Cape">Eastern Cape</option>
                <option value="Free State">Free State</option>
                <option value="Limpopo">Limpopo</option>
                <option value="Mpumalanga">Mpumalanga</option>
                <option value="North West">North West</option>
                <option value="Northern Cape">Northern Cape</option>
              </select>
            </div>
            <div className="fg">
              <div className="fl">CIDB grade</div>
              <select className="fs" name="cidb_grade" value={profile.cidb_grade || ''} onChange={handleChange}>
                <option value="Grade 1 CE / GB / EP">Grade 1 CE / GB / EP</option>
                <option value="Grade 2 CE / GB / EP">Grade 2 CE / GB / EP</option>
                <option value="Grade 3 CE / GB / EP">Grade 3 CE / GB / EP</option>
                <option value="Grade 4 CE / GB / EP">Grade 4 CE / GB / EP</option>
                <option value="Grade 5 CE / GB / EP">Grade 5 CE / GB / EP</option>
                <option value="Grade 6 CE / GB / EP">Grade 6 CE / GB / EP</option>
              </select>
            </div>
          </div>
          <div className="fr">
            <div className="fg"><div className="fl">Website</div><input className="fi" name="website" value={profile.website || ''} onChange={handleChange} /></div>
            <div className="fg"><div className="fl">Email</div><input className="fi" name="email" value={profile.email || ''} onChange={handleChange} /></div>
          </div>
          <div className="fg" style={{marginBottom: '.625rem'}}>
            <div className="fl">Services portfolio</div>
            <textarea className="fta" name="services_portfolio" style={{minHeight: '65px'}} value={profile.services_portfolio || ''} onChange={handleChange}></textarea>
          </div>
          <button className="btn btn-green" style={{fontSize: '11px'}} onClick={handleSave} disabled={saving}>
            <i className="ti ti-device-floppy"></i> {saving ? 'Saving...' : 'Save profile'}
          </button>
        </div>
        <div className="card">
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
      </div>
    </div>
  );
}
