import React from 'react';

export default function Projects() {
  return (
    <div className="page active" id="page-projects">
      <div className="ph-row">
        <div className="ph">
          <h1>Project Command Centre</h1>
          <p>A live operating dashboard for every project — not folders</p>
        </div>
        <select className="fs" id="proj-select" style={{maxWidth: '280px'}} defaultValue="Ekurhuleni road rehab">
          <option>Ekurhuleni road rehab (R13M)</option>
          <option>DPW maintenance (R180k)</option>
        </select>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>
      <div id="proj-command">
        <div style={{padding: '20px', textAlign: 'center', color: 'var(--ink3)'}}>Select a project to view its command dashboard.</div>
      </div>
    </div>
  );
}
