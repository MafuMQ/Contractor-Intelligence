import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const { companyId } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const docRef = doc(db, 'companies', companyId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.company_profile) {
          setProfile(data.company_profile);
        }
      }
    } catch (error) {
      console.error('Error fetching profile for dashboard:', error);
    }
  };

  return (
    <div className="page active" id="page-dashboard">
      <div className="ceo-brief" id="ceo-brief">
        <div className="ceo-brief-head">
          <div>
            <div className="ceo-greet" id="ceo-greet">Good morning, {profile?.company_name || 'Contractor'}</div>
            <div className="ceo-sub" id="ceo-date">Today's Executive Briefing</div>
          </div>
          <div className="ceo-brief-badge"><i className="ti ti-sparkles"></i> AI-generated at <span id="ceo-time">06:00</span></div>
        </div>
        <div className="ceo-brief-grid">
          <div className="ceo-stat"><div className="ceo-stat-v" style={{color: '#FCA5A5'}}>3</div><div className="ceo-stat-l">items need attention today</div></div>
          <div className="ceo-stat"><div className="ceo-stat-v" style={{color: '#FDE68A'}}>R2.4m</div><div className="ceo-stat-l">cashflow at risk in 13 days</div></div>
          <div className="ceo-stat"><div className="ceo-stat-v" style={{color: '#86EFAC'}}>4</div><div className="ceo-stat-l">tenders close this week</div></div>
          <div className="ceo-stat"><div className="ceo-stat-v" style={{color: '#93C5FD'}}>15%</div><div className="ceo-stat-l">portfolio margin (was 18%)</div></div>
        </div>
        <div className="ceo-brief-foot" id="ceo-narrative">
          Three matters need your decision today, the most urgent being an NEC Early Warning notice due on the Ekurhuleni contract. Cashflow tightens in two weeks as Payment Certificate 6 is overdue — chase it now. Rain on Wednesday threatens the concrete pour, so the order should be placed within 48 hours. On the upside, three new tenders match your CIDB grading.
        </div>
      </div>

      <div className="g2" style={{marginBottom: '1rem', alignItems: 'start'}}>
        <div className="card" style={{margin: 0}}>
          <div className="ct"><i className="ti ti-list-check"></i> Today's Action List <span style={{marginLeft: 'auto', fontSize: '10px', color: 'var(--ink3)'}}>prioritised by AI</span></div>
          <div id="action-list">
            <div className="act-item"><div className="act-pri high">URGENT</div><div className="act-body"><div className="act-title">Sign &amp; submit NEC Early Warning (Ekurhuleni)</div><div className="act-meta">Contract risk · Due today 12:00</div></div><div className="act-go" onClick={() => navigate('/contract')}>Review &amp; Sign</div></div>
            <div className="act-item"><div className="act-pri high">URGENT</div><div className="act-body"><div className="act-title">Follow up overdue PC6 (DPW Gauteng)</div><div className="act-meta">Cashflow · R850k outstanding</div></div><div className="act-go" onClick={() => navigate('/financial')}>Draft letter</div></div>
            <div className="act-item"><div className="act-pri med">MEDIUM</div><div className="act-body"><div className="act-title">Approve concrete order for Wednesday</div><div className="act-meta">Procurement · 30m³ required</div></div><div className="act-go" onClick={() => navigate('/procurement')}>Approve</div></div>
          </div>
        </div>

        <div className="card" style={{margin: 0, background: 'linear-gradient(160deg,#0F2540,#1A3A5C)', border: '1px solid rgba(201,168,76,.25)'}}>
          <div className="ct" style={{color: 'white', borderColor: 'rgba(255,255,255,.1)'}}><i className="ti ti-robot" style={{color: 'var(--gold)'}}></i> Autonomous Assistant <span style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '9px', color: '#86EFAC'}}><span style={{width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E', display: 'inline-block'}}></span> Working</span></div>
          <div id="assistant-feed">
            <div className="asst"><div className="asst-ic"><i className="ti ti-check"></i></div><div className="asst-txt">I verified COIDA status. Valid until November.</div></div>
            <div className="asst"><div className="asst-ic"><i className="ti ti-brain"></i></div><div className="asst-txt">I matched <b>3 new tenders</b> to your CIDB Grade 1 profile. Two are highly recommended based on our recent City Power wins.</div><div className="asst-act"><button className="asst-btn" onClick={() => navigate('/alerts')}>View matches</button></div></div>
            <div className="asst"><div className="asst-ic"><i className="ti ti-calculator"></i></div><div className="asst-txt">I've updated the City Power MV cable laying pricing templates with the latest 2025 labour schedule rates.</div><div className="asst-act"><button className="asst-btn" onClick={() => navigate('/estimating')}>Open templates</button></div></div>
          </div>
        </div>
      </div>

      <div className="health-card">
        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '1.5rem', alignItems: 'start', position: 'relative'}}>
          <div>
            <div style={{fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,.5)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: '4px'}}>Contractor Health Score™</div>
            <div style={{fontSize: '52px', fontWeight: 800, lineHeight: 1, color: 'white'}}>84</div>
            <div className="health-bar" style={{width: '120px'}}><div className="health-fill" style={{width: '84%', background: 'var(--gold)'}}></div></div>
            <div style={{fontSize: '9px', color: 'rgba(255,255,255,.5)', marginTop: '4px'}}>Out of 100 · Updated today</div>
            <button className="btn btn-gold" style={{marginTop: '.75rem', fontSize: '11px'}} onClick={() => navigate('/bid')}><i className="ti ti-chart-bar"></i> See improvement plan</button>
          </div>
          <div>
            <div style={{fontSize: '8px', fontWeight: 700, color: 'rgba(255,255,255,.45)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: '.5rem'}}>Score breakdown</div>
            <div className="g3" style={{gap: '.5rem', marginBottom: '.5rem'}}>
              <div className="health-metric clickable" data-metric="compliance"><div className="health-metric-val">92</div><div className="health-metric-lbl">Compliance</div><div className="health-bar" style={{marginTop: '3px'}}><div className="health-fill" style={{width: '92%', background: '#10B981'}}></div></div></div>
              <div className="health-metric clickable" data-metric="tenderwin"><div className="health-metric-val">88</div><div className="health-metric-lbl">Tender Win</div><div className="health-bar" style={{marginTop: '3px'}}><div className="health-fill" style={{width: '88%', background: '#3B82F6'}}></div></div></div>
              <div className="health-metric clickable" data-metric="financial"><div className="health-metric-val">71</div><div className="health-metric-lbl">Financial</div><div className="health-bar" style={{marginTop: '3px'}}><div className="health-fill" style={{width: '71%', background: '#F59E0B'}}></div></div></div>
            </div>
            <div className="g3" style={{gap: '.5rem'}}>
              <div className="health-metric clickable" data-metric="technical"><div className="health-metric-val">95</div><div className="health-metric-lbl">Technical Fit</div><div className="health-bar" style={{marginTop: '3px'}}><div className="health-fill" style={{width: '95%', background: '#10B981'}}></div></div></div>
              <div className="health-metric clickable" data-metric="delivery"><div className="health-metric-val">78</div><div className="health-metric-lbl">Delivery</div><div className="health-bar" style={{marginTop: '3px'}}><div className="health-fill" style={{width: '78%', background: '#C9A84C'}}></div></div></div>
              <div className="health-metric clickable" data-metric="growth"><div className="health-metric-val">80</div><div className="health-metric-lbl">Growth</div><div className="health-bar" style={{marginTop: '3px'}}><div className="health-fill" style={{width: '80%', background: '#8B5CF6'}}></div></div></div>
            </div>
            <div style={{marginTop: '.5rem', fontSize: '8.5px', fontWeight: 700, color: 'var(--gold3)', letterSpacing: '.08em'}}>RESTORING PRIDE. BUILDING LEGACIES. CHANGING LIVES.</div>
          </div>
        </div>
      </div>

      <div className="health-detail" id="health-detail"></div>
      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="stat acc"><div className="stat-l">New alerts today</div><div className="stat-v">12</div><div className="stat-s">3 high match (&gt;85%)</div></div>
        <div className="stat"><div className="stat-l">Active bids</div><div className="stat-v">4</div><div className="stat-s">2 pricing · 1 submitted</div></div>
        <div className="stat"><div className="stat-l">Pipeline value</div><div className="stat-v">R48M</div><div className="stat-s">Est. potential</div></div>
        <div className="stat"><div className="stat-l">Compliance score</div><div className="stat-v">92%</div><div className="stat-s">COIDA expiring 42d</div></div>
      </div>
      
      <div style={{fontSize: '10px', fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '.625rem'}}>The 4 Pillars of Contractor Success</div>
      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="pillar" onClick={() => navigate('/tender')}><div className="pillar-accent" style={{background: 'linear-gradient(to right,var(--green),var(--gold))'}}></div><div className="pillar-icon" style={{background: 'rgba(30,107,60,.1)', color: 'var(--green)'}}><i className="ti ti-trophy"></i></div><div className="pillar-title">Win Work</div><div className="pillar-sub">Find, analyse, score, and win the right tenders.</div><div className="pillar-modules"><span className="pm" style={{background: 'rgba(30,107,60,.1)', color: 'var(--green3)'}}>Tender Intel</span><span className="pm" style={{background: 'rgba(30,107,60,.1)', color: 'var(--green3)'}}>Compliance</span><span className="pm" style={{background: 'rgba(30,107,60,.1)', color: 'var(--green3)'}}>Bid Score</span></div></div>
        <div className="pillar" onClick={() => navigate('/estimating')}><div className="pillar-accent" style={{background: 'linear-gradient(to right,#3B82F6,#8B5CF6)'}}></div><div className="pillar-icon" style={{background: 'rgba(59,130,246,.1)', color: '#3B82F6'}}><i className="ti ti-building-skyscraper"></i></div><div className="pillar-title">Deliver Work</div><div className="pillar-sub">Estimate, plan, and execute projects profitably.</div><div className="pillar-modules"><span className="pm" style={{background: 'rgba(59,130,246,.1)', color: '#1D4ED8'}}>QS &amp; Rates</span><span className="pm" style={{background: 'rgba(59,130,246,.1)', color: '#1D4ED8'}}>Contract</span><span className="pm" style={{background: 'rgba(59,130,246,.1)', color: '#1D4ED8'}}>Pipeline</span></div></div>
        <div className="pillar" onClick={() => navigate('/financial')}><div className="pillar-accent" style={{background: 'linear-gradient(to right,var(--gold),#F97316)'}}></div><div className="pillar-icon" style={{background: 'rgba(201,168,76,.1)', color: 'var(--gold)'}}><i className="ti ti-shield-dollar"></i></div><div className="pillar-title">Protect Profit</div><div className="pillar-sub">Cashflow, contract risk, and claims management.</div><div className="pillar-modules"><span className="pm" style={{background: 'rgba(201,168,76,.1)', color: '#78620A'}}>Cashflow</span><span className="pm" style={{background: 'rgba(201,168,76,.1)', color: '#78620A'}}>Claims</span><span className="pm" style={{background: 'rgba(201,168,76,.1)', color: '#78620A'}}>Risk</span></div></div>
        <div className="pillar" onClick={() => navigate('/knowledge')}><div className="pillar-accent" style={{background: 'linear-gradient(to right,#8B5CF6,#EC4899)'}}></div><div className="pillar-icon" style={{background: 'rgba(139,92,246,.1)', color: '#8B5CF6'}}><i className="ti ti-rocket"></i></div><div className="pillar-title">Grow Business</div><div className="pillar-sub">Market intelligence, knowledge, and strategy.</div><div className="pillar-modules"><span className="pm" style={{background: 'rgba(139,92,246,.1)', color: '#6D28D9'}}>Knowledge</span><span className="pm" style={{background: 'rgba(139,92,246,.1)', color: '#6D28D9'}}>Market Rates</span></div></div>
      </div>
      <div className="g2">
        <div className="card">
          <div className="ct"><i className="ti ti-star"></i> Top opportunities — {profile?.company_name || 'Contractor'}</div>
          <div className="opp-card" onClick={() => navigate('/tender')}><div className="opp-icon fac"><i className="ti ti-home-cog"></i></div><div className="opp-body"><div className="opp-title">Integrated facilities management — DPW Gauteng</div><div className="opp-meta"><span className="badge bna">Grade 1</span><span>Gauteng</span><span>R80k–R200k/mo</span><span style={{color: '#EF4444', fontWeight: 600}}>14 days left</span></div></div><div className="opp-score"><div className="opp-match">91%</div><div className="opp-mlbl">MATCH</div></div></div>
          <div className="opp-card" onClick={() => navigate('/tender')}><div className="opp-icon civil"><i className="ti ti-road"></i></div><div className="opp-body"><div className="opp-title">Road rehabilitation — Ekurhuleni Metro</div><div className="opp-meta"><span className="badge bna">CIDB 5CE</span><span>Gauteng</span><span>R8M–R15M</span><span style={{color: '#D97706', fontWeight: 600}}>21 days</span></div></div><div className="opp-score"><div className="opp-match">94%</div><div className="opp-mlbl">MATCH</div></div></div>
          <div className="opp-card" onClick={() => navigate('/tender')}><div className="opp-icon elec"><i className="ti ti-bolt"></i></div><div className="opp-body"><div className="opp-title">City Power labour contract — cable laying</div><div className="opp-meta"><span className="badge bna">CIDB EP</span><span>Johannesburg</span><span>R2M–R8M</span><span>30 days</span></div></div><div className="opp-score"><div className="opp-match">87%</div><div className="opp-mlbl">MATCH</div></div></div>
        </div>
        <div className="card">
          <div className="ct"><i className="ti ti-bell-ringing"></i> Live alerts <span className="badge bgo" style={{marginLeft: 'auto'}}>3 new</span></div>
          <div className="alert-item new"><div className="alert-dot new"></div><div style={{flex: 1}}><div className="alert-title">Building maintenance — DPW Gauteng</div><div className="alert-meta"><span className="badge bg">Grade 1 GB</span><span>R180k</span><span style={{color: '#EF4444', fontWeight: 600}}>Closes 7 Jul</span></div></div><button className="btn btn-navy" style={{fontSize: '10px', padding: '4px 8px'}} onClick={() => navigate('/tender')}><i className="ti ti-brain"></i> Analyse</button></div>
          <div className="alert-item new"><div className="alert-dot new"></div><div style={{flex: 1}}><div className="alert-title">Security services — Ekurhuleni Metro</div><div className="alert-meta"><span className="badge bg">Grade 1</span><span>R95k/mo</span><span style={{color: '#D97706', fontWeight: 600}}>Closes 18 Jul</span></div></div><button className="btn btn-navy" style={{fontSize: '10px', padding: '4px 8px'}} onClick={() => navigate('/tender')}><i className="ti ti-brain"></i> Analyse</button></div>
          <div className="alert-item act"><div className="alert-dot act"></div><div style={{flex: 1}}><div className="alert-title">City Power cable laying — labour contract</div><div className="alert-meta"><span className="badge bg">CIDB EP</span><span>R2M–R8M</span><span>Closes 30 Jul</span></div></div><button className="btn btn-navy" style={{fontSize: '10px', padding: '4px 8px'}} onClick={() => navigate('/tender')}><i className="ti ti-brain"></i> Analyse</button></div>
          <button className="btn btn-outline" style={{width: '100%', marginTop: '.375rem', justifyContent: 'center', fontSize: '11px'}} onClick={() => navigate('/alerts')}><i className="ti ti-bell"></i> View all alerts</button>
        </div>
      </div>
      <div className="card" style={{background: 'var(--navy)', border: '1px solid rgba(201,168,76,.2)'}}>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem'}}>
          <div><div style={{fontSize: '9px', fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: '6px'}}>Mission</div><div style={{fontSize: '14px', fontWeight: 700, color: 'white', lineHeight: 1.5}}>To make every South African contractor more profitable, compliant, competitive, and capable of delivering successful projects.</div></div>
          <div><div style={{fontSize: '9px', fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: '6px'}}>Vision</div><div style={{fontSize: '14px', fontWeight: 700, color: 'white', lineHeight: 1.5}}>To become the operating system that powers construction and infrastructure delivery across Africa.</div></div>
        </div>
        <div className="tricolour" style={{marginTop: '1rem'}}></div>
        <div style={{textAlign: 'center', marginTop: '.5rem', fontSize: '8px', fontWeight: 700, color: 'var(--gold3)', letterSpacing: '.1em'}}>RESTORING PRIDE. BUILDING LEGACIES. CHANGING LIVES. · CONTRACTOR INTELLIGENCE SA · A JERNUAMBO FSG TECHNOLOGY</div>
      </div>
    </div>
  );
}
