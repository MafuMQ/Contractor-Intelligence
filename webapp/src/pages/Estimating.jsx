import React, { useState } from 'react';

export default function Estimating() {
  const [activeAgent, setActiveAgent] = useState('qs');

  return (
    <div className="page active" id="page-estimating">
      <div className="ph">
        <h1>Estimating & QS Intelligence</h1>
        <p>4 specialist AI agents — QS, Tender, Contract Manager, CEO Strategist — with SABS/COLTO/JBCC and City Power rates</p>
      </div>
      <div style={{marginBottom: '.875rem'}}>
        <div style={{fontSize: '9.5px', fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '.5rem'}}>Select your AI advisor</div>
        <div className="agent-grid">
          <div className={`agent-card ${activeAgent === 'qs' ? 'active' : ''}`} onClick={() => setActiveAgent('qs')}><div className="agent-icon" style={{background: 'rgba(30,107,60,.1)', color: 'var(--green)'}}><i className="ti ti-calculator"></i></div><div className="agent-name">QS Agent</div><div className="agent-role">Measurement & pricing</div></div>
          <div className={`agent-card ${activeAgent === 'tender' ? 'active' : ''}`} onClick={() => setActiveAgent('tender')}><div className="agent-icon" style={{background: 'rgba(26,58,92,.1)', color: 'var(--navy)'}}><i className="ti ti-file-search"></i></div><div className="agent-name">Tender Agent</div><div className="agent-role">Bid strategy</div></div>
          <div className={`agent-card ${activeAgent === 'contract' ? 'active' : ''}`} onClick={() => setActiveAgent('contract')}><div className="agent-icon" style={{background: 'rgba(239,68,68,.1)', color: '#EF4444'}}><i className="ti ti-scale"></i></div><div className="agent-name">Contract Manager</div><div className="agent-role">NEC/GCC/FIDIC/JBCC</div></div>
          <div className={`agent-card ${activeAgent === 'commercial' ? 'active' : ''}`} onClick={() => setActiveAgent('commercial')}><div className="agent-icon" style={{background: 'rgba(245,158,11,.12)', color: '#D97706'}}><i className="ti ti-shield-dollar"></i></div><div className="agent-name">Commercial Mgr</div><div className="agent-role">Profit protection</div></div>
          <div className={`agent-card ${activeAgent === 'ceo' ? 'active' : ''}`} onClick={() => setActiveAgent('ceo')}><div className="agent-icon" style={{background: 'rgba(139,92,246,.1)', color: '#8B5CF6'}}><i className="ti ti-crown"></i></div><div className="agent-name">CEO Strategist</div><div className="agent-role">Business growth</div></div>
        </div>
      </div>
      <div className="g2" style={{alignItems: 'start'}}>
        <div className="card">
          <div className="ct"><i className="ti ti-message-circle"></i> <span id="agent-chat-title">QS Agent — Measurement & Pricing</span></div>
          <div className="chat-win" id="qs-chat">
            <div className="chat-msg">
              <div className="chat-av ai"><i className="ti ti-calculator" style={{fontSize: '10px'}}></i></div>
              <div className="chat-bub ai">Good day. I'm the JERNUAMBO FSG QS Agent — benchmarked against the April 2025 SABS 1200, JBCC, and COLTO Master Libraries, and the City Power Labour Pricing Schedule (157 rates). Ask me anything about pricing, BOQ analysis, rates, or SA construction practice.</div>
            </div>
          </div>
          <div className="chat-row">
            <input className="chat-inp" id="qs-input" placeholder="e.g. Rate for MV joint 300mm² City Power?" />
            <button className="chat-send" id="qs-send"><i className="ti ti-send"></i></button>
          </div>
        </div>
        <div>
          <div className="card">
            <div className="ct"><i className="ti ti-bulb"></i> Quick queries</div>
            <div style={{display: 'flex', flexDirection: 'column', gap: '3px'}}>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> City Power — MV cable & jointing rates</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> Bulk excavation rate — Gauteng</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> Cleaning rate — government building</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> NEC3 compensation events — FM</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> City Power contract contingency</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> CIDB grade — City Power EP tender</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> BOQ review — MV switchgear vs City Power</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '10.5px'}}><i className="ti ti-chevron-right"></i> Security guard rate — Gauteng 2025</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
