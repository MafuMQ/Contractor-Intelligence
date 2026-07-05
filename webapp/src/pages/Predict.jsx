import React from 'react';

export default function Predict() {
  return (
    <div className="page active" id="page-predict">
      <div className="ph-row">
        <div className="ph">
          <h1>Predictive Intelligence</h1>
          <p>What the AI sees coming — before it happens</p>
        </div>
        <span className="badge bgo" style={{fontSize: '10px'}}><i className="ti ti-crystal-ball"></i> Forecast</span>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>
      <div className="pred-banner">
        <i className="ti ti-radar" style={{fontSize: '26px', color: 'var(--gold)'}}></i>
        <div>
          <div style={{fontSize: '14px', fontWeight: 800, color: 'white'}}>The AI is monitoring 11 forward risks across your portfolio</div>
          <div style={{fontSize: '11.5px', color: 'rgba(255,255,255,.7)'}}>Each forecast carries a confidence level and a recommended pre-emptive action. Acting early is almost always cheaper than reacting.</div>
        </div>
      </div>
      <div id="pred-list">
        <div className="card" style={{marginTop: '15px'}}>
          <div className="alert-item urg">
            <div className="alert-dot urg"></div>
            <div style={{flex: 1}}>
              <div className="alert-title">Cashflow Deficit Prediction</div>
              <div className="alert-meta">
                <span className="badge br">95% Confidence</span><span>Financial</span>
                <span>R850k deficit expected in Month 1 of Ekurhuleni project</span>
              </div>
            </div>
            <button className="btn btn-navy" style={{fontSize: '10px', padding: '4px 8px', flexShrink: 0}}><i className="ti ti-eye"></i> View details</button>
          </div>
        </div>
      </div>
    </div>
  );
}
