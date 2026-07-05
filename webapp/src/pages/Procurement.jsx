import React, { useState } from 'react';

export default function Procurement() {
  const [activeTab, setActiveTab] = useState('rfq');

  return (
    <div className="page active" id="page-procurement">
      <div className="ph">
        <h1>Procurement Intelligence</h1>
        <p>Generate RFQs, compare supplier quotes, and end WhatsApp procurement chaos</p>
      </div>
      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'rfq' ? 'active' : ''}`} onClick={() => setActiveTab('rfq')}><i className="ti ti-file-text"></i> RFQ Generator</button>
        <button className={`tab-btn ${activeTab === 'compare' ? 'active' : ''}`} onClick={() => setActiveTab('compare')}><i className="ti ti-table"></i> Quote Comparison</button>
      </div>
      
      {activeTab === 'rfq' && (
        <div className="tab-panel active" id="proc-rfq">
          <div className="g2">
            <div className="card">
              <div className="ct"><i className="ti ti-file-text"></i> Generate RFQ</div>
              <div className="fr">
                <div className="fg"><div className="fl">Package name</div><input className="fi" id="rfq-pkg" placeholder="e.g. Ready-mix concrete supply" /></div>
                <div className="fg">
                  <div className="fl">Supplier category</div>
                  <select className="fs" id="rfq-cat">
                    <option>Materials</option><option>Plant hire</option>
                    <option>Subcontractor</option><option>Consumables</option>
                  </select>
                </div>
              </div>
              <div className="fg" style={{marginBottom: '.625rem'}}>
                <div className="fl">Scope / BOQ items</div>
                <textarea className="fta" id="rfq-scope" placeholder="e.g. 180m³ of 25MPa concrete, delivered to site over 4 weeks. Pump required for slab pours."></textarea>
              </div>
              <div className="fr">
                <div className="fg"><div className="fl">Required delivery date</div><input className="fi" id="rfq-date" type="date" /></div>
                <div className="fg"><div className="fl">Site location</div><input className="fi" id="rfq-loc" defaultValue="Gauteng" placeholder="Site location" /></div>
              </div>
              <button className="btn btn-navy" style={{width: '100%', justifyContent: 'center'}}><i className="ti ti-sparkles"></i> Generate RFQ with AI</button>
            </div>
            <div className="card">
              <div className="ct"><i className="ti ti-mail"></i> RFQ output <button className="btn btn-outline" style={{marginLeft: 'auto', fontSize: '10px', padding: '3px 8px'}}><i className="ti ti-download"></i> PDF</button></div>
              <div id="rfq-output" style={{fontSize: '12px', lineHeight: 1.7, color: 'var(--charcoal)', minHeight: '200px'}}>
                <div style={{textAlign: 'center', color: 'var(--ink4)', padding: '3rem 1rem'}}>
                  <i className="ti ti-file-text" style={{fontSize: '32px', display: 'block', marginBottom: '8px'}}></i>
                  Fill in the form and generate a professional RFQ email, supplier checklist, and comparison structure.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'compare' && (
        <div className="tab-panel active" id="proc-compare">
          <div className="card">
            <div className="ct"><i className="ti ti-table"></i> Supplier quote comparison — ready-mix concrete</div>
            <div style={{overflowX: 'auto'}}>
              <table className="rt" style={{minWidth: '700px'}}>
                <thead>
                  <tr><th>Supplier</th><th>Price (R)</th><th>Lead time</th><th>Payment terms</th><th>Compliance</th><th>Risk</th><th>Recommendation</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{fontWeight: 600}}>AfriSam Midrand</td><td>R2,850/m³</td><td>2 days</td><td>30 days</td>
                    <td><span className="badge bg">Full</span></td><td><span className="badge bg">Low</span></td>
                    <td><span className="badge bgo">★ Recommended</span></td>
                  </tr>
                  <tr>
                    <td style={{fontWeight: 600}}>Lafarge Centurion</td><td>R2,790/m³</td><td>3 days</td><td>COD</td>
                    <td><span className="badge bg">Full</span></td><td><span className="badge bb">Medium</span></td>
                    <td>Cheapest but COD strains cashflow</td>
                  </tr>
                  <tr>
                    <td style={{fontWeight: 600}}>Local supplier</td><td>R2,650/m³</td><td>5 days</td><td>30 days</td>
                    <td><span className="badge ba">Partial</span></td><td><span className="badge ba">High</span></td>
                    <td>No SANS 878 cert — verify before use</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div style={{marginTop: '.875rem', padding: '.875rem', background: 'rgba(30,107,60,.07)', borderRadius: 'var(--r-md)', fontSize: '12px', lineHeight: 1.6}}>
              <strong style={{color: 'var(--green)'}}>AI Recommendation:</strong> AfriSam offers the best balance — only R60/m³ more than the cheapest but with 30-day terms (protecting your cashflow) and full SANS 878 compliance. The local supplier's R200/m³ saving is not worth the compliance risk on a government contract.
            </div>
            <button className="btn btn-outline" style={{marginTop: '.75rem', fontSize: '11px'}}><i className="ti ti-download"></i> Export comparison PDF</button>
          </div>
        </div>
      )}
    </div>
  );
}
