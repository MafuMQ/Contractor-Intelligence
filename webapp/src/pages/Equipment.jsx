import React from 'react';

export default function Equipment() {
  return (
    <div className="page active" id="page-equipment">
      <div className="ph">
        <h1>Equipment Intelligence</h1>
        <p>Track your fleet — utilisation, downtime, cost per hour, and hire-vs-own decisions</p>
      </div>
      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="stat acc"><div className="stat-l">Total plant cost (month)</div><div className="stat-v">R287k</div><div className="stat-s">Own + hired</div></div>
        <div className="stat"><div className="stat-l">Underutilised</div><div className="stat-v" style={{color: '#D97706'}}>2</div><div className="stat-s">Below 60% utilisation</div></div>
        <div className="stat"><div className="stat-l">Maintenance due</div><div className="stat-v" style={{color: '#EF4444'}}>1</div><div className="stat-s">Dozer D6 — 3 days</div></div>
        <div className="stat"><div className="stat-l">Fleet utilisation</div><div className="stat-v" style={{color: 'var(--green)'}}>73%</div><div className="stat-s">Target: 80%+</div></div>
      </div>
      <div className="card">
        <div className="ct">
          <i className="ti ti-backhoe"></i> Fleet tracker 
          <button className="btn btn-outline" style={{marginLeft: 'auto', fontSize: '10px', padding: '3px 8px'}}><i className="ti ti-plus"></i> Add plant</button>
        </div>
        <div style={{overflowX: 'auto'}}>
          <table className="rt" style={{minWidth: '800px'}}>
            <thead>
              <tr><th>Equipment</th><th>Ownership</th><th>Cost/day</th><th>Utilisation</th><th>Project assigned</th><th>Maintenance due</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr><td style={{fontWeight: 600}}>20T Excavator (×2)</td><td><span className="badge bg">Owned</span></td><td>R4,200</td><td><span style={{color: 'var(--green)', fontWeight: 700}}>88%</span></td><td>Ekurhuleni road rehab</td><td>15 Aug 2026</td><td><span className="badge bg">Active</span></td></tr>
              <tr><td style={{fontWeight: 600}}>TLB (backhoe loader)</td><td><span className="badge bg">Owned</span></td><td>R2,400</td><td><span style={{color: 'var(--green)', fontWeight: 700}}>81%</span></td><td>DPW maintenance</td><td>2 Sep 2026</td><td><span className="badge bg">Active</span></td></tr>
              <tr><td style={{fontWeight: 600}}>10T Tipper (×4)</td><td><span className="badge bg">Owned</span></td><td>R1,800</td><td><span style={{color: 'var(--green)', fontWeight: 700}}>76%</span></td><td>Ekurhuleni road rehab</td><td>20 Aug 2026</td><td><span className="badge bg">Active</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Roller 10T</td><td><span className="badge bg">Owned</span></td><td>R1,600</td><td><span style={{color: '#D97706', fontWeight: 700}}>54%</span></td><td>Standby</td><td>10 Sep 2026</td><td><span className="badge ba">Underused</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Dozer D6</td><td><span className="badge ba">Hired</span></td><td>R5,500</td><td><span style={{color: '#D97706', fontWeight: 700}}>48%</span></td><td>Eskom Duvha (pending)</td><td style={{color: '#EF4444', fontWeight: 600}}>27 Jun — 3 days</td><td><span className="badge br">Service due</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Generator 100kVA</td><td><span className="badge bg">Owned</span></td><td>R900</td><td><span style={{color: 'var(--green)', fontWeight: 700}}>92%</span></td><td>DPW maintenance</td><td>5 Oct 2026</td><td><span className="badge bg">Active</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Bakkie (×3)</td><td><span className="badge bg">Owned</span></td><td>R650</td><td><span style={{color: 'var(--green)', fontWeight: 700}}>95%</span></td><td>Multiple sites</td><td>Various</td><td><span className="badge bg">Active</span></td></tr>
            </tbody>
          </table>
        </div>
        <div style={{marginTop: '.875rem', padding: '.875rem', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 'var(--r-md)', fontSize: '12px', lineHeight: 1.6}}>
          <strong style={{color: '#78350F'}}>⚠ Hire vs own:</strong> The hired Dozer D6 at R5,500/day is only 48% utilised. At that rate you're paying ~R110,000/month. If utilisation stays below 60%, hiring per-job is more cost-effective than the monthly hire contract. Consider releasing it until the Eskom Duvha contract is confirmed.
        </div>
      </div>
    </div>
  );
}
