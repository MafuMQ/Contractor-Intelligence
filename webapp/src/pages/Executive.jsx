import React from 'react';

export default function Executive() {
  return (
    <div className="page active" id="page-executive">
      <div className="ph-row">
        <div className="ph">
          <h1>Executive Intelligence</h1>
          <p>The company at a glance — every metric explains why it moved and what to do next</p>
        </div>
        <span className="badge bgo" style={{fontSize: '10px'}}><i className="ti ti-crown"></i> CEO View</span>
      </div>
      <div className="tricolour" style={{marginBottom: '.875rem'}}></div>

      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="exec-kpi"><div className="exec-kpi-l">Company Health</div><div className="exec-kpi-v">84<span>/100</span></div><div className="exec-kpi-d up"><i className="ti ti-trending-up"></i> +3 this month</div></div>
        <div className="exec-kpi"><div className="exec-kpi-l">Work in Hand</div><div className="exec-kpi-v">R48.2m</div><div className="exec-kpi-d up"><i className="ti ti-trending-up"></i> 7 active projects</div></div>
        <div className="exec-kpi"><div className="exec-kpi-l">Cash Position</div><div className="exec-kpi-v">R3.1m</div><div className="exec-kpi-d down"><i className="ti ti-trending-down"></i> tightening</div></div>
        <div className="exec-kpi"><div className="exec-kpi-l">Tender Win Rate</div><div className="exec-kpi-v">31%</div><div className="exec-kpi-d up"><i className="ti ti-trending-up"></i> above SA avg</div></div>
      </div>

      <div className="g2" style={{alignItems: 'start', marginBottom: '1rem'}}>
        <div className="card" style={{margin: 0}}>
          <div className="ct"><i className="ti ti-report-analytics"></i> Metrics that explain themselves</div>
          <div id="exec-metrics">
            <div style={{padding: '10px', fontSize: '12px'}}>
              <strong>Cashflow is tightening</strong> due to delayed payment on DPW facilities management contract. 
            </div>
          </div>
        </div>
        <div className="card" style={{margin: 0}}>
          <div className="ct"><i className="ti ti-bulb"></i> Strategic recommendations</div>
          <div id="exec-recommendations">
            <div style={{padding: '10px', fontSize: '12px'}}>
              Focus on Grade 1 Facilities tenders where win rate is 80%. Submit overdue variations on Ekurhuleni road rehab to unlock R150k.
            </div>
          </div>
        </div>
      </div>

      <div className="g2" style={{alignItems: 'start'}}>
        <div className="card" style={{margin: 0}}>
          <div className="ct"><i className="ti ti-heartbeat"></i> Project health</div>
          <div id="exec-projects">
            <div style={{padding: '10px', fontSize: '12px'}}>All 7 active projects are tracking well against schedule.</div>
          </div>
        </div>
        <div className="card" style={{margin: 0}}>
          <div className="ct"><i className="ti ti-users"></i> Client & supplier risk ratings</div>
          <div id="exec-risk">
            <div style={{padding: '10px', fontSize: '12px'}}>City Power: High Payment Risk. AfriSam: Low Supply Risk.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
