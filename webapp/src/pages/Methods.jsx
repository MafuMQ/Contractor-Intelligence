import React, { useState } from 'react';

export default function Methods() {
  const [activeTab, setActiveTab] = useState('generate');
  
  return (
    <div className="page active" id="page-methods">
      <div className="ph-row">
        <div className="ph">
          <h1>Construction Method Intelligence™</h1>
          <p>The AI construction documentation engine — upload a tender, get project-specific method statements, ITPs, JHAs, and quality plans in minutes</p>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
          <span className="badge bgo" style={{fontSize: '10px'}}><i className="ti ti-sparkles"></i> Premium</span>
        </div>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>

      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'generate' ? 'active' : ''}`} onClick={() => setActiveTab('generate')}><i className="ti ti-wand"></i> Generate</button>
        <button className={`tab-btn ${activeTab === 'library' ? 'active' : ''}`} onClick={() => setActiveTab('library')}><i className="ti ti-folder"></i> Document Library</button>
        <button className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`} onClick={() => setActiveTab('about')}><i className="ti ti-info-circle"></i> What it produces</button>
      </div>

      {activeTab === 'generate' && (
        <div className="tab-panel active" id="cmi-generate">
          <div id="cmi-step-upload">
            <div className="card">
              <div className="ct"><i className="ti ti-upload"></i> Step 1 — Upload tender documents</div>
              <div className="upload-zone" id="cmi-zone">
                <div className="uz-icon"><i className="ti ti-files"></i></div>
                <div style={{fontSize: '13px', fontWeight: 700, color: 'var(--navy)', marginBottom: '3px'}}>Drop tender, BOQ, drawings, specs & contract — or click to browse</div>
                <div style={{fontSize: '11px', color: 'var(--ink3)', marginBottom: '.625rem'}}>The AI reads scope, BOQ items, specifications, and contract requirements to determine which documents this tender needs</div>
                <button className="btn btn-navy"><i className="ti ti-upload"></i> Browse files</button>
              </div>
              <div style={{textAlign: 'center', margin: '.625rem 0', fontSize: '11px', color: 'var(--ink4)'}}>— or paste the scope of works / BOQ preamble —</div>
              <textarea className="fta" id="cmi-paste" placeholder="Paste scope of works, BOQ items, key specifications, or tender summary here..."></textarea>
              <div style={{display: 'flex', gap: '.5rem', marginTop: '.625rem', alignItems: 'flex-end', flexWrap: 'wrap'}}>
                <div className="fg" style={{flex: 1, minWidth: '160px'}}>
                  <div className="fl">Project type</div>
                  <select className="fs" id="cmi-type" defaultValue="">
                    <option value="">Auto-detect</option>
                    <option>Civil — roads & earthworks</option><option>Civil — water & sewer</option>
                    <option>Civil — stormwater</option><option>Building works</option>
                    <option>Structural steel</option><option>Electrical — City Power</option>
                    <option>Wetland rehabilitation</option><option>Facilities maintenance</option>
                  </select>
                </div>
                <div className="fg" style={{flex: 1, minWidth: '160px'}}>
                  <div className="fl">Contract form</div>
                  <select className="fs" id="cmi-contract" defaultValue="">
                    <option value="">Auto-detect</option>
                    <option>NEC3</option><option>NEC4</option><option>GCC 2015</option>
                    <option>GCC 2020</option><option>JBCC</option><option>FIDIC</option>
                    <option>COLTO/SABS 1200</option>
                  </select>
                </div>
                <button className="btn btn-navy" style={{padding: '8px 18px', fontSize: '12px'}}><i className="ti ti-scan"></i> Analyse & recommend documents</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div className="tab-panel active" id="cmi-library">
          <div className="card">
            <div className="ct"><i className="ti ti-folder"></i> Document Library</div>
            <div id="cmi-lib-empty" style={{textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--ink4)'}}>
              <i className="ti ti-folder-open" style={{fontSize: '36px', display: 'block', marginBottom: '8px'}}></i>
              <div style={{fontSize: '13px', fontWeight: 600, color: 'var(--ink3)', marginBottom: '3px'}}>No saved documents yet</div>
              <div style={{fontSize: '11px'}}>Generate method statements in the Generate tab — they'll be saved here for reuse, version control, and team sharing.</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'about' && (
        <div className="tab-panel active" id="cmi-about">
          <div className="g2">
            <div className="card">
              <div className="ct"><i className="ti ti-file-stack"></i> Documents it generates</div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', fontSize: '11px'}}>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-file-text" style={{color: 'var(--green)'}}></i> Method Statements</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-clipboard-check" style={{color: 'var(--green)'}}></i> Inspection & Test Plans (ITPs)</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-alert-triangle" style={{color: 'var(--green)'}}></i> Job Hazard Analyses (JHAs)</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-shield-check" style={{color: 'var(--green)'}}></i> Safe Work Method Statements</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-checklist" style={{color: 'var(--green)'}}></i> Task Risk Assessments</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-award" style={{color: 'var(--green)'}}></i> Quality Control Plans</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-leaf" style={{color: 'var(--green)'}}></i> Environmental Procedures</div>
                <div style={{display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0'}}><i className="ti ti-settings-check" style={{color: 'var(--green)'}}></i> Commissioning Procedures</div>
              </div>
            </div>
            <div className="card">
              <div className="ct"><i className="ti ti-list-numbers"></i> Every method statement includes</div>
              <div style={{fontSize: '10.5px', color: 'var(--ink2)', columnCount: 2, columnGap: '14px', lineHeight: 1.7}}>
                1. Project Information<br/>2. Purpose<br/>3. Scope of Work<br/>4. References<br/>5. Responsibilities<br/>6. Plant & Equipment<br/>7. Materials<br/>8. Labour<br/>9. PPE Requirements<br/>10. Methodology & Sequence<br/>11. Inspection & Test Plan<br/>12. Quality Assurance<br/>13. Hold Points<br/>14. Health & Safety<br/>15. Environmental Controls<br/>16. Risks & Mitigation<br/>17. Emergency Procedures<br/>18. Records & Sign-off
              </div>
            </div>
          </div>
          <div className="card" style={{background: 'rgba(30,107,60,.05)', borderColor: 'rgba(30,107,60,.2)'}}>
            <div style={{display: 'flex', gap: '10px', alignItems: 'flex-start'}}>
              <i className="ti ti-bulb" style={{fontSize: '22px', color: 'var(--green)', flexShrink: 0, marginTop: '2px'}}></i>
              <div>
                <div style={{fontSize: '13px', fontWeight: 700, color: 'var(--navy)', marginBottom: '3px'}}>Project-specific, not generic templates</div>
                <div style={{fontSize: '11.5px', color: 'var(--ink2)', lineHeight: 1.6}}>Every document is built from your tender's actual scope, BOQ items, specifications, and contract form — referencing SANS, COLTO/COTO, SABS 1200, and your contract obligations (NEC/GCC/FIDIC/JBCC). The AI flags missing information and asks you to confirm assumptions rather than inventing project facts. Output is a professional, editable first draft — engineering judgment still belongs to you.</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
