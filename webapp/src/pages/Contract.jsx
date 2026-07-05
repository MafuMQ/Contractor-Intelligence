import React from 'react';

export default function Contract() {
  return (
    <div className="page active" id="page-contract">
      <div className="ph">
        <h1>Contract Intelligence</h1>
        <p>Upload any SA contract — AI identifies risks, notice periods, compensation events, penalties, and red flags</p>
      </div>
      <div className="g2">
        <div className="card">
          <div className="ct"><i className="ti ti-upload"></i> Analyse contract document</div>
          <div className="upload-zone" style={{marginBottom: '.625rem'}}>
            <div className="uz-icon"><i className="ti ti-file-description"></i></div>
            <div style={{fontSize: '12px', fontWeight: 700, color: 'var(--navy)', marginBottom: '3px'}}>Upload NEC3/NEC4/GCC/FIDIC/JBCC contract</div>
            <div style={{fontSize: '10.5px', color: 'var(--ink3)', marginBottom: '.5rem'}}>AI detects contract type, highlights red flags and notice periods</div>
            <button className="btn btn-navy" style={{fontSize: '11px'}}><i className="ti ti-upload"></i> Upload contract</button>
          </div>
          <textarea className="fta" placeholder="Or paste contract clauses here..."></textarea>
          <button className="btn btn-navy" style={{width: '100%', justifyContent: 'center', marginTop: '.5rem'}}><i className="ti ti-brain"></i> Analyse contract</button>
        </div>
        <div className="card">
          <div className="ct"><i className="ti ti-alert-triangle"></i> Sample — NEC3 red flag summary</div>
          <div className="risk-item High">
            <span className="rbadge High">Critical</span>
            <div style={{flex: 1}}>
              <div className="rcat">Notice Period</div>
              <div className="rtext">Clause 61.3: CE notice within 8 weeks of becoming aware. Missed notice = no entitlement. Set calendar alerts on contract award.</div>
            </div>
          </div>
          <div className="risk-item High">
            <span className="rbadge High">High</span>
            <div style={{flex: 1}}>
              <div className="rcat">Financial</div>
              <div className="rtext">Clause 50.2: Payment within 4 weeks. If client fails to pay, serve notice within 3 weeks or lose interest claim.</div>
            </div>
          </div>
          <div className="risk-item Medium">
            <span className="rbadge Medium">Medium</span>
            <div style={{flex: 1}}>
              <div className="rcat">Programme</div>
              <div className="rtext">Clause 32.2: Programme must be resubmitted every 4 weeks. Failure gives client right to withhold 25% of payments.</div>
            </div>
          </div>
          <div className="risk-item Low">
            <span className="rbadge Low">Low</span>
            <div style={{flex: 1}}>
              <div className="rcat">Insurance</div>
              <div className="rtext">Table 26.3: Contractor must maintain Works insurance (full replacement), public liability (R50M), and employer's liability throughout.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
