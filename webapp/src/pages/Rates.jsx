import React from 'react';

export default function Rates() {
  return (
    <div className="page active" id="page-rates">
      <div className="ph">
        <h1>Market Intelligence</h1>
        <p>Live rate benchmarking — SABS 1200, COLTO, JBCC, City Power Labour Schedule (157 rates), and FSG market data</p>
      </div>
      <div className="card">
        <div style={{display: 'flex', gap: '.5rem', marginBottom: '.75rem', flexWrap: 'wrap'}}>
          <input className="fi" id="rate-search" placeholder="Search: cleaning, MV cable, excavation, jointing, security, asphalt..." style={{flex: 1, minWidth: '200px'}} />
          <select className="fs" style={{width: '220px'}} id="rate-cat" defaultValue="">
            <option value="">All categories</option>
            <option>Soft Services</option><option>Civil — Earthworks</option>
            <option>Civil — Concrete</option><option>Civil — Roads</option>
            <option>Civil — Pipelines</option><option>Civil — Wetlands</option>
            <option>Preliminaries</option>
            <option>Excavation & Earthworks</option><option>Reinstatement & Surfacing</option>
            <option>Site Preliminaries</option>
            <option>MV/LV Cable Installation</option><option>Cable Joints & Terminations</option>
            <option>Substations & Switchgear</option>
            <option>LV Distribution & Switchgear</option><option>Street Lighting & Poles</option>
            <option>Overhead Lines (ABC)</option>
            <option>Metering</option><option>Substation Maintenance</option>
            <option>Admin & Documentation</option>
          </select>
          <select className="fs" style={{width: '160px'}} id="rate-src" defaultValue="">
            <option value="">All sources</option><option>City Power</option>
            <option>COLTO</option><option>SABS 1200G</option>
            <option>SABS 1200L</option><option>SABS 1200H</option>
            <option>Market</option><option>Spec</option>
          </select>
        </div>
        <div style={{fontSize: '10px', color: 'var(--ink3)', marginBottom: '.5rem'}} id="rate-count">Loading rates...</div>
        <div style={{overflowX: 'auto'}}>
          <table className="rt" style={{minWidth: '750px'}}>
            <thead>
              <tr><th>Description</th><th>Unit</th><th>Source</th><th>Low (R)</th><th>Mid (R)</th><th>High (R)</th><th>Risk</th></tr>
            </thead>
            <tbody id="rate-tbody">
              {/* Data will be populated here via dummyData or React state */}
              <tr>
                <td>Clear and grub site</td><td>ha</td><td>SABS 1200C</td><td>R9,000</td><td>R12,500</td><td>R18,000</td><td><span className="badge bg">Low</span></td>
              </tr>
              <tr>
                <td>Excavate soft material &gt; 2m deep</td><td>m3</td><td>SABS 1200D</td><td>R85</td><td>R110</td><td>R150</td><td><span className="badge ba">Med</span></td>
              </tr>
              <tr>
                <td>Lay 3-core 300mm2 MV Cable</td><td>m</td><td>City Power</td><td>R115</td><td>R125</td><td>R140</td><td><span className="badge bg">Low</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
