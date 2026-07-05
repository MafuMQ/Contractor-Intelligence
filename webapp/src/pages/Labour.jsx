import React from 'react';

export default function Labour() {
  return (
    <div className="page active" id="page-labour">
      <div className="ph">
        <h1>Labour Intelligence</h1>
        <p>Track crews, productivity, and labour cost — turn site output into better estimates</p>
      </div>
      <div className="g4" style={{marginBottom: '1rem'}}>
        <div className="stat acc"><div className="stat-l">Total labour (month)</div><div className="stat-v">R412k</div><div className="stat-s">Across all crews</div></div>
        <div className="stat"><div className="stat-l">Active workers</div><div className="stat-v">38</div><div className="stat-s">6 crews deployed</div></div>
        <div className="stat"><div className="stat-l">Attendance</div><div className="stat-v" style={{color: 'var(--green)'}}>94%</div><div className="stat-s">This week</div></div>
        <div className="stat"><div className="stat-l">Productivity risk</div><div className="stat-v" style={{color: '#D97706'}}>1</div><div className="stat-s">Cable team below target</div></div>
      </div>
      <div className="card">
        <div className="ct"><i className="ti ti-users-group"></i> Crew tracker</div>
        <div style={{overflowX: 'auto'}}>
          <table className="rt" style={{minWidth: '850px'}}>
            <thead>
              <tr><th>Crew / category</th><th>Workers</th><th>Daily rate</th><th>Productivity output</th><th>Project</th><th>Attendance</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr><td style={{fontWeight: 600}}>Bricklaying gang</td><td>6</td><td>R750/day</td><td>~500 bricks/day each</td><td>DPW maintenance</td><td><span className="badge bg">96%</span></td><td><span className="badge bg">On target</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Pipe-laying gang</td><td>8</td><td>R650/day</td><td>~35m/day</td><td>Stormwater upgrade</td><td><span className="badge bg">92%</span></td><td><span className="badge bg">On target</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Concrete team</td><td>5</td><td>R700/day</td><td>~18m³/day</td><td>Ekurhuleni road rehab</td><td><span className="badge bg">98%</span></td><td><span className="badge bg">On target</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Cable-laying team</td><td>6</td><td>R720/day</td><td><span style={{color: '#D97706', fontWeight: 700}}>~80m/day (target 120m)</span></td><td>City Power contract</td><td><span className="badge ba">85%</span></td><td><span className="badge ba">Below target</span></td></tr>
              <tr><td style={{fontWeight: 600}}>General labour</td><td>10</td><td>R450/day</td><td>Task-based</td><td>Multiple sites</td><td><span className="badge bg">93%</span></td><td><span className="badge bg">On target</span></td></tr>
              <tr><td style={{fontWeight: 600}}>Cleaning crew</td><td>3</td><td>R420/day</td><td>~1,500m²/day</td><td>School cleaning contract</td><td><span className="badge bg">100%</span></td><td><span className="badge bg">On target</span></td></tr>
            </tbody>
          </table>
        </div>
        <div style={{marginTop: '.875rem', padding: '.875rem', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 'var(--r-md)', fontSize: '12px', lineHeight: 1.6}}>
          <strong style={{color: '#78350F'}}>⚠ Productivity risk:</strong> The cable-laying team is achieving 80m/day against a target of 120m/day on the City Power contract. At 85% attendance and R720/day × 6 workers, you're losing ~R0.36/m in margin. Investigate: is this a skills gap, a supervision issue, or unrealistic estimating? This data should feed back into your next City Power rate build-up.
        </div>
      </div>
    </div>
  );
}
