import React from 'react';

export default function Knowledge() {
  return (
    <div className="page active" id="page-knowledge">
      <div className="ph">
        <h1>Knowledge Engine</h1>
        <p>The ChatGPT for South African contractors — SA construction law, standards, templates, and expert guidance</p>
      </div>
      <div className="g2" style={{alignItems: 'start'}}>
        <div className="card">
          <div className="ct"><i className="ti ti-brain"></i> Ask anything — construction knowledge</div>
          <div className="chat-win" id="know-chat">
            <div className="chat-msg">
              <div className="chat-av ai"><i className="ti ti-brain" style={{fontSize: '10px'}}></i></div>
              <div className="chat-bub ai">I'm the Contractor Intelligence SA Knowledge Engine — built on South African construction law, SABS, COLTO, NEC3/NEC4, GCC, FIDIC, JBCC, CIDB Act, City Power pricing, and real-world contractor experience from JERNUAMBO FSG. Ask me anything from "How do I calculate preliminaries?" to "What is the CIDB penalty for submitting false declarations?"</div>
            </div>
          </div>
          <div className="chat-row">
            <input className="chat-inp" id="know-input" placeholder="e.g. How do I calculate a NEC3 compensation event?" />
            <button className="chat-send"><i className="ti ti-send"></i></button>
          </div>
        </div>
        <div>
          <div className="card">
            <div className="ct"><i className="ti ti-template"></i> Templates & resources</div>
            <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '11px'}}><i className="ti ti-file-plus"></i> NEC3 CE notification template</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '11px'}}><i className="ti ti-file-plus"></i> Method statement — bulk earthworks</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '11px'}}><i className="ti ti-file-plus"></i> P&G pricing checklist</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '11px'}}><i className="ti ti-certificate"></i> CIDB grading requirements</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '11px'}}><i className="ti ti-calculator"></i> Rate build-up from first principles</button>
              <button className="btn btn-outline" style={{justifyContent: 'flex-start', fontSize: '11px'}}><i className="ti ti-bolt"></i> City Power labour vs supply contracts</button>
            </div>
          </div>
          <div className="card">
            <div className="ct"><i className="ti ti-book-2"></i> Knowledge base</div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11px'}}>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>GCC 2015</div><div style={{color: 'var(--ink3)'}}>General Conditions of Contract</div>
              </div>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>NEC3 / NEC4</div><div style={{color: 'var(--ink3)'}}>Engineering & Construction</div>
              </div>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>JBCC</div><div style={{color: 'var(--ink3)'}}>Building Agreement</div>
              </div>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>FIDIC</div><div style={{color: 'var(--ink3)'}}>Red / Yellow / Silver Books</div>
              </div>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>SABS 1200</div><div style={{color: 'var(--ink3)'}}>SA Standard Specification</div>
              </div>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>COLTO</div><div style={{color: 'var(--ink3)'}}>Road & Bridge Works</div>
              </div>
              <div style={{padding: '7px', background: 'var(--offwhite)', borderRadius: 'var(--r-sm)'}}>
                <div style={{fontWeight: 600, color: 'var(--navy)', marginBottom: '2px'}}>CIDB Act</div><div style={{color: 'var(--ink3)'}}>Construction Industry</div>
              </div>
              <div style={{padding: '7px', background: 'rgba(201,168,76,.1)', borderRadius: 'var(--r-sm)', border: '1px solid rgba(201,168,76,.3)'}}>
                <div style={{fontWeight: 700, color: 'var(--gold2)', marginBottom: '2px'}}>City Power</div><div style={{color: 'var(--ink3)'}}>Labour Pricing Schedule (157 rates)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
