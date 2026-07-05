import React from 'react';

export default function Financial() {
  return (
    <div className="page active" id="page-financial">
      <div className="ph">
        <h1>Financial Intelligence</h1>
        <p>Cashflow forecasting, retention tracking, working capital analysis — know your numbers before you bid</p>
      </div>
      <div className="g2">
        <div className="card">
          <div className="ct"><i className="ti ti-chart-line"></i> Cashflow forecast — Ekurhuleni road rehab (R13M)</div>
          <div style={{marginBottom: '.5rem', fontSize: '11px', color: 'var(--ink3)'}}>Green = income · Red = expenditure</div>
          
          <div className="cf-month">
            <span className="cf-label">Month 1</span>
            <div className="cf-track">
              <div className="cf-in" style={{width: '30%'}}></div>
              <div className="cf-out" style={{width: '55%'}}></div>
            </div>
            <span className="cf-val" style={{color: '#EF4444'}}>-R850k</span>
          </div>
          <div className="cf-month">
            <span className="cf-label">Month 2</span>
            <div className="cf-track">
              <div className="cf-in" style={{width: '65%'}}></div>
              <div className="cf-out" style={{width: '50%'}}></div>
            </div>
            <span className="cf-val" style={{color: 'var(--green)'}}>+R390k</span>
          </div>
          <div className="cf-month">
            <span className="cf-label">Month 3</span>
            <div className="cf-track">
              <div className="cf-in" style={{width: '80%'}}></div>
              <div className="cf-out" style={{width: '60%'}}></div>
            </div>
            <span className="cf-val" style={{color: 'var(--green)'}}>+R520k</span>
          </div>
          <div className="cf-month">
            <span className="cf-label">Month 4</span>
            <div className="cf-track">
              <div className="cf-in" style={{width: '75%'}}></div>
              <div className="cf-out" style={{width: '55%'}}></div>
            </div>
            <span className="cf-val" style={{color: 'var(--green)'}}>+R650k</span>
          </div>
          <div className="cf-month">
            <span className="cf-label">Month 5</span>
            <div className="cf-track">
              <div className="cf-in" style={{width: '70%'}}></div>
              <div className="cf-out" style={{width: '40%'}}></div>
            </div>
            <span className="cf-val" style={{color: 'var(--green)'}}>+R780k</span>
          </div>
          <div className="cf-month">
            <span className="cf-label">Month 6</span>
            <div className="cf-track">
              <div className="cf-in" style={{width: '85%'}}></div>
              <div className="cf-out" style={{width: '35%'}}></div>
            </div>
            <span className="cf-val" style={{color: 'var(--green)'}}>+R1.1M</span>
          </div>
          <div style={{marginTop: '.75rem', padding: '.625rem', background: 'rgba(239,68,68,.07)', border: '1px solid #FECACA', borderRadius: 'var(--r-md)', fontSize: '11.5px'}}>
            <strong style={{color: '#7F1D1D'}}>⚠ Warning:</strong> Month 1 cashflow deficit of R850k. You need <strong>R850,000 working capital</strong> to survive Month 1.
          </div>
        </div>
        <div className="card">
          <div className="ct"><i className="ti ti-coin"></i> Financial dashboard</div>
          <div className="g2" style={{marginBottom: '.75rem'}}>
            <div className="stat">
              <div className="stat-l">Working capital needed</div>
              <div className="stat-v" style={{color: '#EF4444', fontSize: '16px'}}>R850k</div>
              <div className="stat-s">Month 1 deficit</div>
            </div>
            <div className="stat">
              <div className="stat-l">Retention (10%)</div>
              <div className="stat-v" style={{fontSize: '16px'}}>R1.3M</div>
              <div className="stat-s">Released at completion</div>
            </div>
            <div className="stat">
              <div className="stat-l">Projected profit</div>
              <div className="stat-v" style={{color: 'var(--green)', fontSize: '16px'}}>R1.95M</div>
              <div className="stat-s">15% margin</div>
            </div>
            <div className="stat acc">
              <div className="stat-l">Contract value</div>
              <div className="stat-v" style={{fontSize: '16px'}}>R13M</div>
              <div className="stat-s">6-month programme</div>
            </div>
          </div>
          <div className="ct" style={{marginTop: '.25rem'}}><i className="ti ti-chart-bar"></i> Payment schedule</div>
          <table className="rt" style={{fontSize: '11px'}}>
            <thead>
              <tr><th>Month</th><th>Interim cert</th><th>Payment (90%)</th><th>Cumulative</th></tr>
            </thead>
            <tbody>
              <tr><td>Month 1</td><td>R1.08M</td><td>R975k</td><td>R975k</td></tr>
              <tr><td>Month 2</td><td>R2.34M</td><td>R2.1M</td><td>R3.08M</td></tr>
              <tr><td>Month 3</td><td>R2.88M</td><td>R2.6M</td><td>R5.68M</td></tr>
              <tr><td>Month 4</td><td>R2.7M</td><td>R2.43M</td><td>R8.11M</td></tr>
              <tr><td>Month 5</td><td>R2.52M</td><td>R2.27M</td><td>R10.38M</td></tr>
              <tr><td>Month 6</td><td>R3.06M</td><td>R2.75M</td><td>R13.13M</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
