import React from 'react';

export default function Subscriptions() {
  return (
    <div className="page active" id="page-subscriptions">
      <div className="ph" style={{textAlign: 'center', maxWidth: '560px', margin: '0 auto 1.25rem'}}>
        <h1>Subscription Plans</h1>
        <p>Join South African contractors using Contractor Intelligence SA to win more tenders, protect profit, and grow their businesses.</p>
        <div style={{fontSize: '8.5px', fontWeight: 700, color: 'var(--gold)', letterSpacing: '.1em', marginTop: '5px'}}>RESTORING PRIDE. BUILDING LEGACIES. CHANGING LIVES.</div>
      </div>
      <div className="tier-grid" style={{marginBottom: '1.25rem'}}>
        <div className="tier">
          <div className="tier-name">Free</div><div className="tier-price">R0</div><div className="tier-period">forever</div><div className="tier-divider"></div>
          <ul className="tier-feat">
            <li><i className="ti ti-check"></i>3 tender alerts/week</li>
            <li><i className="ti ti-check"></i>3 dissections/month</li>
            <li><i className="ti ti-check"></i>Public discovery</li>
            <li><i className="ti ti-check"></i>Compliance vault (view)</li>
            <li className="off"><i className="ti ti-x"></i>Bid Intelligence</li>
            <li className="off"><i className="ti ti-x"></i>AI agent access</li>
            <li className="off"><i className="ti ti-x"></i>Financial intelligence</li>
            <li className="off"><i className="ti ti-x"></i>Claims Intelligence</li>
          </ul>
          <button className="btn btn-outline" style={{width: '100%', justifyContent: 'center', fontSize: '11px'}}>Current plan</button>
        </div>
        <div className="tier">
          <div className="tier-name">Starter</div><div className="tier-price">R299</div><div className="tier-period">per month</div><div className="tier-divider"></div>
          <ul className="tier-feat">
            <li><i className="ti ti-check"></i>Daily tender alerts</li>
            <li><i className="ti ti-check"></i>10 dissections/month</li>
            <li><i className="ti ti-check"></i>Bid pipeline tracker</li>
            <li><i className="ti ti-check"></i>Compliance vault + alerts</li>
            <li><i className="ti ti-check"></i>Market Intelligence (read)</li>
            <li className="off"><i className="ti ti-x"></i>AI QS agents</li>
            <li className="off"><i className="ti ti-x"></i>Financial Intelligence</li>
            <li className="off"><i className="ti ti-x"></i>Claims Intelligence</li>
          </ul>
          <button className="btn btn-navy" style={{width: '100%', justifyContent: 'center', fontSize: '11px'}}><i className="ti ti-crown"></i>Subscribe — R299/mo</button>
        </div>
        <div className="tier featured">
          <div className="tier-badge">★ MOST POPULAR</div>
          <div className="tier-name">Professional</div><div className="tier-price">R999</div><div className="tier-period">per month</div><div className="tier-divider"></div>
          <ul className="tier-feat">
            <li><i className="ti ti-check"></i><strong>Instant</strong> tender alerts</li>
            <li><i className="ti ti-check"></i>Unlimited dissections</li>
            <li><i className="ti ti-check"></i>Full Bid Intelligence</li>
            <li><i className="ti ti-check"></i>All 4 AI agents</li>
            <li><i className="ti ti-check"></i>Financial Intelligence</li>
            <li><i className="ti ti-check"></i>Claims Intelligence</li>
            <li><i className="ti ti-check"></i>Contract Intelligence</li>
            <li><i className="ti ti-check"></i>Monthly Q&A with Luthando</li>
          </ul>
          <button className="btn btn-gold" style={{width: '100%', justifyContent: 'center', fontSize: '11px'}}><i className="ti ti-crown"></i>Subscribe — R999/mo</button>
        </div>
        <div className="tier">
          <div className="tier-name">Enterprise</div><div className="tier-price">R3,499</div><div className="tier-period">per month</div><div className="tier-divider"></div>
          <ul className="tier-feat">
            <li><i className="ti ti-check"></i>Everything in Professional</li>
            <li><i className="ti ti-check"></i>Up to 10 team seats</li>
            <li><i className="ti ti-check"></i>White-label reports</li>
            <li><i className="ti ti-check"></i>Custom rate library</li>
            <li><i className="ti ti-check"></i>API access</li>
            <li><i className="ti ti-check"></i>Dedicated account manager</li>
            <li><i className="ti ti-check"></i>1-on-1 monthly strategy</li>
            <li><i className="ti ti-check"></i>Priority support</li>
          </ul>
          <button className="btn btn-navy" style={{width: '100%', justifyContent: 'center', fontSize: '11px'}}><i className="ti ti-phone"></i>Contact us</button>
        </div>
      </div>
      <div className="card" style={{background: 'var(--navy)', border: '1px solid rgba(201,168,76,.25)', textAlign: 'center', padding: '1.375rem'}}>
        <div style={{fontSize: '15px', fontWeight: 800, color: 'white', marginBottom: '4px'}}>200 Professional subscribers = R199,800/month recurring</div>
        <div style={{fontSize: '11px', color: 'rgba(255,255,255,.5)', marginBottom: '.75rem'}}>Every contractor who finds and wins one extra tender through this platform pays for their subscription 50x over.</div>
        <div style={{fontSize: '8px', fontWeight: 700, color: 'var(--gold)', letterSpacing: '.1em'}}>RESTORING PRIDE. BUILDING LEGACIES. CHANGING LIVES. · A JERNUAMBO FSG TECHNOLOGY</div>
        <div className="tricolour" style={{marginTop: '.75rem', maxWidth: '200px', marginLeft: 'auto', marginRight: 'auto'}}></div>
      </div>
    </div>
  );
}
