import React from 'react';

export default function Claims() {
  return (
    <div className="page active" id="page-claims">
      <div className="ph">
        <h1>Claims Intelligence</h1>
        <p>Track compensation events, variations, EOT claims, and notice deadlines — never miss a claims opportunity</p>
      </div>
      <div className="g2">
        <div className="card">
          <div className="ct"><i className="ti ti-scale"></i> Active claims tracker</div>
          <div className="alert-item urg">
            <div className="alert-dot urg"></div>
            <div style={{flex: 1}}>
              <div className="alert-title">CE Notification — Unforeseen rock (Cl. 60.1(12))</div>
              <div className="alert-meta">
                <span className="badge br">URGENT</span><span>NEC3 CE</span>
                <span style={{color: '#EF4444', fontWeight: 600}}>Notice due in 4 days · 27 Jun 2026</span>
              </div>
            </div>
            <button className="btn btn-navy" style={{fontSize: '10px', padding: '4px 8px', flexShrink: 0}}><i className="ti ti-send"></i> Draft notice</button>
          </div>
          <div className="alert-item act">
            <div className="alert-dot act"></div>
            <div style={{flex: 1}}>
              <div className="alert-title">Variation — Additional kerbing 220m (Cl. 14.3)</div>
              <div className="alert-meta">
                <span className="badge ba">Pending</span><span>GCC</span>
                <span>R79,200 claimed</span><span>Response due 5 Jul</span>
              </div>
            </div>
            <button className="btn btn-outline" style={{fontSize: '10px', padding: '4px 8px', flexShrink: 0}}><i className="ti ti-eye"></i> View</button>
          </div>
          <div className="alert-item act">
            <div className="alert-dot act"></div>
            <div style={{flex: 1}}>
              <div className="alert-title">EOT Claim — Client instruction delay 8 days (Cl. 60.1(1))</div>
              <div className="alert-meta">
                <span className="badge bb">In progress</span><span>NEC3</span>
                <span>8 days extension sought</span>
              </div>
            </div>
            <button className="btn btn-outline" style={{fontSize: '10px', padding: '4px 8px', flexShrink: 0}}><i className="ti ti-eye"></i> View</button>
          </div>
        </div>
        <div className="card">
          <div className="ct"><i className="ti ti-book"></i> NEC3/NEC4 notice period calculator</div>
          <div className="fr" style={{marginBottom: '.5rem'}}>
            <div className="fg">
              <div className="fl">Contract type</div>
              <select className="fs" defaultValue="NEC3">
                <option>NEC3</option><option>NEC4</option><option>GCC 2015</option>
                <option>JBCC</option><option>FIDIC</option>
              </select>
            </div>
            <div className="fg">
              <div className="fl">Event date</div>
              <input className="fi" type="date" />
            </div>
          </div>
          <div style={{background: 'var(--offwhite)', borderRadius: 'var(--r-md)', padding: '.75rem', fontSize: '11.5px', lineHeight: 1.7}}>
            <div style={{fontWeight: 700, color: 'var(--navy)', marginBottom: '5px'}}>NEC3 — Key notice periods:</div>
            <div>• <strong>Cl. 61.3:</strong> CE notification — <span style={{color: '#EF4444', fontWeight: 600}}>8 weeks</span> from becoming aware</div>
            <div>• <strong>Cl. 62.3:</strong> Quotation submission — <span style={{color: '#D97706', fontWeight: 600}}>3 weeks</span> from CE notification</div>
            <div>• <strong>Cl. 50.5:</strong> Dispute — <span style={{color: 'var(--navy)', fontWeight: 600}}>4 weeks</span> from assessment</div>
            <div>• <strong>Cl. 13.7:</strong> Reply to communication — <span style={{color: 'var(--navy)', fontWeight: 600}}>1 week</span></div>
            <div>• <strong>Cl. 15.1:</strong> Early warning — <span style={{color: '#EF4444', fontWeight: 600}}>As soon as aware</span></div>
          </div>
          <button className="btn btn-navy" style={{width: '100%', justifyContent: 'center', marginTop: '.625rem'}}><i className="ti ti-brain"></i> Ask Claims Agent</button>
        </div>
      </div>
    </div>
  );
}
