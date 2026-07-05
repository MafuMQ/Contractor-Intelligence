import React from 'react';

export default function Bid() {
  return (
    <div className="page active" id="page-bid">
      <div className="ph">
        <h1>Bid Intelligence</h1>
        <p>AI-powered bid/no-bid scoring — know whether a tender is worth pursuing before you price it</p>
      </div>
      <div className="g2">
        <div className="card">
          <div className="ct"><i className="ti ti-target"></i> Bid/No-Bid Scorecard — Road rehabilitation Ekurhuleni</div>
          <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '.875rem'}}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontSize: '42px', fontWeight: 800, color: 'var(--green)'}}>78</div>
              <div style={{fontSize: '9px', fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.06em'}}>Overall Score</div>
              <div style={{fontSize: '12px', fontWeight: 700, color: 'var(--green)', marginTop: '3px'}}>✓ RECOMMEND BID</div>
            </div>
            <div style={{flex: 1}}>
              <div className="bid-metric"><span className="bid-metric-label">Profitability potential</span><div className="bid-metric-bar"><div className="bid-metric-fill" style={{width: '80%', background: 'var(--green)'}}></div></div><span className="bid-metric-score">8/10</span></div>
              <div className="bid-metric"><span className="bid-metric-label">Competition strength</span><div className="bid-metric-bar"><div className="bid-metric-fill" style={{width: '40%', background: '#EF4444'}}></div></div><span className="bid-metric-score">4/10</span></div>
              <div className="bid-metric"><span className="bid-metric-label">Cashflow risk</span><div className="bid-metric-bar"><div className="bid-metric-fill" style={{width: '90%', background: '#10B981'}}></div></div><span className="bid-metric-score">9/10</span></div>
              <div className="bid-metric"><span className="bid-metric-label">Technical fit</span><div className="bid-metric-bar"><div className="bid-metric-fill" style={{width: '100%', background: '#10B981'}}></div></div><span className="bid-metric-score">10/10</span></div>
              <div className="bid-metric"><span className="bid-metric-label">CIDB & compliance</span><div className="bid-metric-bar"><div className="bid-metric-fill" style={{width: '70%', background: '#F59E0B'}}></div></div><span className="bid-metric-score">7/10</span></div>
              <div className="bid-metric"><span className="bid-metric-label">Plant & resources</span><div className="bid-metric-bar"><div className="bid-metric-fill" style={{width: '85%', background: 'var(--green)'}}></div></div><span className="bid-metric-score">8.5/10</span></div>
            </div>
          </div>
          <div style={{background: 'rgba(30,107,60,.07)', borderRadius: 'var(--r-md)', padding: '.625rem', fontSize: '11.5px', color: 'var(--charcoal)', lineHeight: 1.6}}>
            <strong style={{color: 'var(--green)'}}>Recommendation:</strong> JERNUAMBO FSG should bid. Strong technical fit and cashflow capacity. Main risk is competition — prepare a tight BOQ with 12% margin and ensure CIDB compliance documents are current.
          </div>
        </div>
        <div className="card">
          <div className="ct"><i className="ti ti-brain"></i> AI Bid Advisor — run your own analysis</div>
          <textarea className="fta" id="bid-paste" placeholder="Paste tender details for bid/no-bid analysis...&#10;Include: contract value, CIDB requirement, location, duration, key scope items." style={{minHeight: '120px', marginBottom: '.625rem'}}></textarea>
          <div className="fr">
            <div className="fg"><div className="fl">Your CIDB grade</div><select className="fs" defaultValue="Grade 1 CE/GB"><option>Grade 1 CE/GB</option><option>Grade 1 EP</option><option>3CE</option><option>5CE</option></select></div>
            <div className="fg"><div className="fl">Available plant</div><select className="fs" defaultValue="Yes — own fleet"><option>Yes — own fleet</option><option>Hired plant</option><option>No plant</option></select></div>
          </div>
          <button className="btn btn-navy" style={{width: '100%', justifyContent: 'center'}}><i className="ti ti-target"></i> Run bid/no-bid analysis</button>
        </div>
      </div>
    </div>
  );
}
