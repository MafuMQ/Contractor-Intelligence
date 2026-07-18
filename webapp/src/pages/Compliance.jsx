import React, { useState, useEffect } from 'react';
import { collection, doc, getDoc, getDocs, setDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

const COMPANY_ID = 'default_company';

// ─── VAULT DOCUMENT TYPES (mirrors reference exactly) ─────────────────────────
const VAULT_TYPES = [
  { id: 'cipc',     name: 'CIPC Company Registration (COR14.3)',  numLabel: 'Registration No.',      icon: 'ti-building-bank', expiry: false },
  { id: 'csd',      name: 'CSD Registration Report',              numLabel: 'CSD Supplier (MAAA) No.', icon: 'ti-database',      expiry: false },
  { id: 'cidb',     name: 'CIDB Registration Certificate',        numLabel: 'CIDB CRS No. & Grade',  icon: 'ti-certificate',   expiry: false },
  { id: 'sars',     name: 'SARS Tax Compliance Status PIN',        numLabel: 'Tax Compliance PIN',    icon: 'ti-receipt-tax',   expiry: true  },
  { id: 'coida',    name: 'COIDA Letter of Good Standing',         numLabel: 'COIDA Registration No.', icon: 'ti-shield-check',  expiry: true  },
  { id: 'bbbee',    name: 'B-BBEE Certificate / EME Affidavit',   numLabel: 'B-BBEE Level',          icon: 'ti-award',         expiry: true  },
  { id: 'vat',      name: 'VAT Registration',                      numLabel: 'VAT No.',               icon: 'ti-percentage',    expiry: false },
  { id: 'bank',     name: 'Bank Confirmation Letter',              numLabel: 'Account No.',           icon: 'ti-building-bank', expiry: true  },
  { id: 'uif',      name: 'UIF Registration',                      numLabel: 'UIF Reference No.',     icon: 'ti-users',         expiry: false },
  { id: 'ids',      name: 'Director ID Copies',                    numLabel: 'Director(s)',           icon: 'ti-id',            expiry: false },
  { id: 'letterhead', name: 'Company Letterhead',                  numLabel: '',                      icon: 'ti-file-typography', expiry: false },
  { id: 'profiledoc', name: 'Company Profile Document',            numLabel: '',                      icon: 'ti-book',          expiry: false },
];

// ─── PROFILE FIELDS (mirrors reference exactly) ────────────────────────────────
const PROFILE_FIELDS = [
  { sec: 'Company identity' },
  { id: 'companyName',  label: 'Registered company name', ph: 'Your Company (Pty) Ltd' },
  { id: 'tradingName',  label: 'Trading name',            ph: 'Trading as...' },
  { id: 'regNo',        label: 'CIPC registration no.',   ph: '2026/123456/07' },
  { id: 'entityType',   label: 'Entity type',             ph: '(Pty) Ltd / CC / Sole prop' },
  { id: 'yearsTrading', label: 'Years trading',           ph: 'e.g. 3' },
  { sec: 'Tax & registrations' },
  { id: 'taxNo',        label: 'Income tax no.',                   ph: '9XXXXXXXXX' },
  { id: 'vatNo',        label: 'VAT no. (if registered)',          ph: '4XXXXXXXXX' },
  { id: 'sarsPin',      label: 'SARS tax compliance PIN',          ph: 'AXXXXXXXXX' },
  { id: 'csdNo',        label: 'CSD supplier no.',                 ph: 'MAAA0XXXXXX' },
  { id: 'cidbNo',       label: 'CIDB CRS no.',                     ph: '10XXXXXX' },
  { id: 'cidbGrade',    label: 'CIDB grading(s)',                   ph: '1CE PE / 1GB PE' },
  { id: 'coidaNo',      label: 'COIDA registration no.',           ph: '99XXXXXXXX' },
  { id: 'uifNo',        label: 'UIF reference no.',                ph: 'UXXXXXXXX' },
  { id: 'bbbeeLevel',   label: 'B-BBEE status level',              ph: 'Level 1' },
  { id: 'bbbeeType',    label: 'B-BBEE basis',                     ph: 'EME sworn affidavit' },
  { sec: 'Contact & address' },
  { id: 'contactPerson', label: 'Contact person',    ph: 'Name Surname' },
  { id: 'contactRole',   label: 'Role / designation', ph: 'Director' },
  { id: 'phone',         label: 'Phone',              ph: '0XX XXX XXXX' },
  { id: 'email',         label: 'Email',              ph: 'info@company.co.za' },
  { id: 'physAddress',   label: 'Physical address',  ph: 'Street, Suburb, City, Code' },
  { id: 'postAddress',   label: 'Postal address',    ph: 'PO Box / same as physical' },
  { sec: 'Banking' },
  { id: 'bankName',    label: 'Bank',          ph: 'e.g. FNB' },
  { id: 'bankAccName', label: 'Account name',  ph: 'Your Company (Pty) Ltd' },
  { id: 'bankAccNo',   label: 'Account no.',   ph: '62XXXXXXXXX' },
  { id: 'bankBranch',  label: 'Branch code',   ph: '250655' },
  { id: 'bankAccType', label: 'Account type',  ph: 'Business cheque' },
  { sec: 'Directors & ownership' },
  { id: 'directors',  label: 'Director(s) full names & ID nos.', ph: 'Name Surname — ID 8XXXXXXXXXXXX' },
  { id: 'ownership',  label: 'Ownership profile',                ph: '100% Black-Owned; 100% ...' },
];

const PROFILE_DEMO = {
  companyName: 'JERNUAMBO Facilities Service Group (Pty) Ltd',
  tradingName: 'JERNUAMBO FSG', regNo: '2026/278108/07', entityType: '(Pty) Ltd',
  yearsTrading: '1', taxNo: '', vatNo: '', sarsPin: '', csdNo: '', cidbNo: '',
  cidbGrade: '1CE PE / 1GB PE', coidaNo: '', uifNo: '', bbbeeLevel: 'Level 1',
  bbbeeType: 'EME sworn affidavit', contactPerson: 'Luthando Mngqundaniso',
  contactRole: 'Director', phone: '', email: 'info@jernuambofsg.co.za',
  physAddress: '', postAddress: '', bankName: '', bankAccName: 'JERNUAMBO Facilities Service Group (Pty) Ltd',
  bankAccNo: '', bankBranch: '', bankAccType: 'Business cheque',
  directors: 'Luthando Mngqundaniso — ID ...', ownership: '100% Black-Owned',
};

const VAULT_DEMO = {
  cipc:  { num: '2026/278108/07', expiry: '', fileName: '' },
  csd:   { num: 'MAAA0278108', expiry: '', fileName: '' },
  cidb:  { num: 'CRS-00278108 / Grade 1CE/GB/EP', expiry: '', fileName: '' },
  sars:  { num: 'PIN-9087612345', expiry: '2026-09-18', fileName: '' },
  coida: { num: 'COIDA-2026-44891', expiry: '2026-08-04', fileName: '' },
  bbbee: { num: 'Level 1 EME', expiry: '2027-03-31', fileName: '' },
  vat:   { num: '', expiry: '', fileName: '' },
  bank:  { num: '', expiry: '', fileName: '' },
  uif:   { num: '', expiry: '', fileName: '' },
  ids:   { num: 'Luthando Mngqundaniso', expiry: '', fileName: '' },
  letterhead:  { num: '', expiry: '', fileName: '' },
  profiledoc:  { num: '', expiry: '', fileName: '' },
};

// ─── EMPLOYEE SEED DATA ────────────────────────────────────────────────────────
const EMP_SEED = [
  { name: 'John M.', role: 'Excavator Operator', col: '#1E6B3C',
    certs: { 'Medical': '2026-07-20', 'Working at Heights': '2026-05-10', 'First Aid': '2027-02-01', 'Operator Licence': '2027-06-30', 'Induction': '' } },
  { name: 'Sipho K.', role: 'Site Supervisor', col: '#1A3A5C',
    certs: { 'Medical': '2027-01-15', 'SAMTRAC': '2027-11-01', 'First Aid': '2026-07-09', 'Driver Licence': '2029-03-01' } },
  { name: 'Thandi N.', role: 'Safety Officer', col: '#6D4C9F',
    certs: { 'Medical': '2026-12-05', 'SACPCMP Registration': '2026-08-02', 'Fire Fighting': '2027-04-18', 'First Aid': '2027-04-18' } },
  { name: 'Peter D.', role: 'General Worker', col: '#C9842C',
    certs: { 'Medical': '2026-06-28', 'Induction': '2026-09-01' } },
];

// ─── EQUIPMENT SEED DATA ──────────────────────────────────────────────────────
const EQ_SEED = [
  { name: 'Excavator 12 (20T)', type: 'Plant',
    certs: { 'Registration': '2027-03-01', 'Insurance': '2026-06-20', 'Inspection': '2026-07-04', 'Calibration': '2026-11-11', 'Service': '2026-08-15' } },
  { name: 'Tipper Truck GP-441', type: 'Vehicle',
    certs: { 'Licence disc': '2026-07-31', 'Roadworthy': '2027-02-10', 'Insurance': '2026-12-01', 'Tracker': '2027-05-05' } },
  { name: 'Mobile Crane 8T', type: 'Lifting',
    certs: { 'Load test': '2026-07-15', 'Inspection': '2026-07-15', 'Insurance': '2026-12-01', 'Operator assigned': '2027-01-01' } },
];

// ─── SUPPLIER SEED DATA ───────────────────────────────────────────────────────
const SUP_SEED = [
  { name: 'AfriSam (Concrete)',                docs: { 'Tax PIN': 'ok', 'B-BBEE': 'ok', 'CSD': 'ok', 'Insurance': 'ok', 'Bank letter': 'ok' }, risk: 8 },
  { name: 'ABC Steel Suppliers',               docs: { 'Tax PIN': 'ok', 'B-BBEE': 'warn', 'CSD': 'ok', 'Insurance': 'bad', 'Bank letter': 'ok' }, risk: 61 },
  { name: 'Electro Sub (Pty) Ltd — subcontractor', docs: { 'Tax PIN': 'ok', 'B-BBEE': 'ok', 'CSD': 'ok', 'Insurance': 'ok', 'Safety file': 'warn', 'CIDB': 'ok' }, risk: 24 },
];

// ─── COMPLIANCE MEMORY ────────────────────────────────────────────────────────
const COMP_MEMORY = [
  { client: 'Eskom',        pat: 'Typically requires enhanced public liability limits, a full safety file, ISO alignment, and vendor registration on their portal in addition to CSD.' },
  { client: 'Municipalities', pat: 'Almost always the full MBD pack (1, 4, 6.1, 8, 9), CSD report, rates clearance and a certified B-BBEE affidavit.' },
  { client: 'SANRAL',       pat: 'CIDB grading strictly enforced; method statements, plant lists and key-personnel CVs usually scored.' },
  { client: 'Transnet',     pat: 'SHEQ documentation weighted heavily; letters of good standing and insurance schedules checked at opening.' },
];

// ─── CLIENT READINESS WEIGHTS ─────────────────────────────────────────────────
const READY_CLIENTS = [
  { nm: 'Eskom',        w: { ins: 1.6, sheq: 1.5, tax: 1.3 } },
  { nm: 'SANRAL',       w: { cidb: 1.7, equip: 1.3, quality: 1.2 } },
  { nm: 'Municipal',    w: { tender: 1.5, bbbee: 1.3, tax: 1.2 } },
  { nm: 'Transnet',     w: { sheq: 1.4, ins: 1.3, quality: 1.3 } },
  { nm: 'Public Works', w: { tender: 1.4, cidb: 1.3, bbbee: 1.2 } },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function daysTo(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  return Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
}
function expClass(days) {
  if (days === null) return 'bad';
  if (days < 0) return 'bad';
  if (days <= 30) return 'warn';
  return 'ok';
}
function scoreColor(v) {
  return v >= 85 ? '#1E6B3C' : v >= 65 ? '#C9842C' : '#DC2626';
}
function certColor(c) {
  return c === 'ok' ? '#D1FAE5' : c === 'warn' ? '#FEF3C7' : '#FEE2E2';
}
function certTextColor(c) {
  return c === 'ok' ? '#065F46' : c === 'warn' ? '#92400E' : '#991B1B';
}
function initials(name) {
  return name.split(' ').map(w => w[0]).join('');
}

// ─────────────────────────────────────────────────────────────────────────────

export default function Compliance() {
  const [activeTab, setActiveTab] = useState('readiness');
  const [vaultData, setVaultData] = useState(VAULT_DEMO);
  const [profile, setProfile] = useState(PROFILE_DEMO);
  const [catDetail, setCatDetail] = useState(null);
  const [profileSaved, setProfileSaved] = useState(false);

  // ── LIVE SCORE COMPUTATION ──────────────────────────────────────────────
  function compCategoryScores() {
    const vaultHave = VAULT_TYPES.filter(t => vaultData[t.id] && (vaultData[t.id].num || vaultData[t.id].fileName)).length;
    const vaultPct = Math.round(vaultHave / VAULT_TYPES.length * 100);
    const profFields = PROFILE_FIELDS.filter(f => !f.sec);
    const profFilled = profFields.filter(f => (profile[f.id] || '').trim()).length;
    const profPct = Math.round(profFilled / profFields.length * 100);

    let expSoon = 0, expired = 0;
    VAULT_TYPES.forEach(t => {
      const d = vaultData[t.id]?.expiry ? daysTo(vaultData[t.id].expiry) : null;
      if (d !== null) { if (d < 0) expired++; else if (d <= 30) expSoon++; }
    });

    const empIssues = EMP_SEED.reduce((n, e) => n + Object.values(e.certs).filter(v => expClass(daysTo(v)) !== 'ok').length, 0);
    const eqIssues  = EQ_SEED.reduce((n,  e) => n + Object.values(e.certs).filter(v => expClass(daysTo(v)) !== 'ok').length, 0);
    const supRisk   = Math.round(SUP_SEED.reduce((n, s) => n + s.risk, 0) / SUP_SEED.length);

    const vd = vaultData;
    const cats = [
      { id: 'corp',    nm: 'Corporate',    v: Math.min(100, Math.round(profPct * 0.5 + vaultPct * 0.5)),
        why: `Blend of your Company Details completeness (${profPct}%) and core registrations in the vault.`,
        fix: 'Complete missing Company Details fields and capture CIPC/CSD/CIDB references in the vault.' },
      { id: 'tender',  nm: 'Tender Docs',  v: vaultPct,
        why: `${vaultHave} of ${VAULT_TYPES.length} standard tender documents are in your vault.`,
        fix: 'Add the missing documents — each one is a form field the Form Filler can then complete automatically.' },
      { id: 'tax',     nm: 'Tax',          v: (vd.sars?.num) ? (expClass(daysTo(vd.sars?.expiry)) === 'ok' ? 100 : 70) : 40,
        why: (vd.sars?.num) ? 'SARS compliance PIN captured.' : 'SARS Tax Compliance PIN not in vault — this alone disqualifies most public tenders.',
        fix: 'Capture your SARS PIN and its expiry in the vault; renew before it lapses.' },
      { id: 'cidb',    nm: 'CIDB',         v: (vd.cidb?.num) ? 92 : 45,
        why: (vd.cidb?.num) ? `CIDB registration captured: ${vd.cidb.num}` : 'CIDB CRS number not captured.',
        fix: 'Capture your CRS number and grading; plan the next grade upgrade to unlock larger tenders.' },
      { id: 'fin',     nm: 'Financial',    v: (vd.bank?.num || vd.bank?.fileName) ? 88 : 55,
        why: 'Bank confirmation ' + ((vd.bank?.num || vd.bank?.fileName) ? 'is in the vault.' : 'missing — required by most returnable schedules.'),
        fix: 'Upload a bank letter under 3 months old; add audited/management accounts for larger tenders.' },
      { id: 'sheq',    nm: 'SHEQ / H&S',   v: Math.max(40, 90 - empIssues * 8),
        why: empIssues ? `${empIssues} workforce certificate issue(s) — medicals, inductions or competencies expired/missing.` : 'Workforce certificates in order.',
        fix: 'Renew flagged employee medicals and competencies; keep the safety file current.' },
      { id: 'ins',     nm: 'Insurance',    v: vd.bank ? 82 : 70,
        why: `Public liability & contract works cover should match each employer's minimum (Eskom commonly requires higher limits).`,
        fix: 'Confirm cover limits against target-client requirements; store the schedule in the vault.' },
      { id: 'bbbee',   nm: 'B-BBEE',       v: (vd.bbbee?.num) ? (expClass(daysTo(vd.bbbee?.expiry)) === 'ok' ? 100 : 65) : 50,
        why: (vd.bbbee?.num) ? `Level captured: ${vd.bbbee.num}` : 'B-BBEE certificate/affidavit not captured.',
        fix: 'Capture level & expiry; EME affidavits must be re-sworn annually.' },
      { id: 'env',     nm: 'Environmental', v: 78,
        why: 'Environmental method statements exist via Method Intelligence; a standing Environmental Policy strengthens submissions.',
        fix: 'Generate and store an Environmental Management Policy in the vault.' },
      { id: 'quality', nm: 'Quality',      v: 76,
        why: 'Quality plans generated per project; no ISO 9001 certification on file.',
        fix: 'Consider ISO 9001 for enterprise clients; store quality policy in the vault.' },
      { id: 'equip',   nm: 'Equipment',    v: Math.max(40, 95 - eqIssues * 10),
        why: eqIssues ? `${eqIssues} plant/vehicle item(s) expired or due — inspections, insurance or licences.` : 'Fleet documentation current.',
        fix: 'Action the flagged items in People & Plant before mobilising affected units.' },
      { id: 'people',  nm: 'Employees',    v: Math.max(40, 95 - empIssues * 7),
        why: empIssues ? `${empIssues} employee certificate issue(s) across the workforce.` : 'All employee certificates current.',
        fix: 'Renew flagged medicals/competencies; complete missing inductions.' },
      { id: 'supply',  nm: 'Suppliers',    v: Math.max(35, 100 - supRisk),
        why: `Average supplier/subcontractor risk is ${supRisk}% across your chain.`,
        fix: 'Chase updated documents from high-risk suppliers before including them in bids.' },
    ];
    const overall = Math.round(cats.reduce((n, c) => n + c.v, 0) / cats.length);
    return { cats, overall, vaultPct, profPct, expSoon, expired, empIssues, eqIssues };
  }

  function clientReadiness(cats) {
    return READY_CLIENTS.map(cl => {
      let sum = 0, wsum = 0;
      cats.forEach(c => { const w = cl.w[c.id] || 1; sum += c.v * w; wsum += w; });
      return { nm: cl.nm, v: Math.round(sum / wsum) };
    });
  }

  function compAllExpiries() {
    const items = [];
    VAULT_TYPES.forEach(t => {
      const d = vaultData[t.id];
      if (d?.expiry) items.push({ what: t.name, who: 'Company document', days: daysTo(d.expiry), date: d.expiry });
    });
    EMP_SEED.forEach(e => Object.entries(e.certs).forEach(([k, v]) => {
      items.push({ what: k, who: `${e.name} — ${e.role}`, days: daysTo(v), date: v || 'missing' });
    }));
    EQ_SEED.forEach(q => Object.entries(q.certs).forEach(([k, v]) => {
      items.push({ what: k, who: q.name, days: daysTo(v), date: v || 'missing' });
    }));
    return items;
  }

  const { cats, overall, vaultPct, profPct, expSoon, expired, empIssues, eqIssues } = compCategoryScores();
  const overallColor = scoreColor(overall);
  const deg = overall * 3.6;
  const clients = clientReadiness(cats);
  const missingVault = VAULT_TYPES.filter(t => !(vaultData[t.id]?.num || vaultData[t.id]?.fileName));
  const disqRisk = Math.max(2, Math.min(96, 100 - overall + 4));
  const disqColor = disqRisk <= 10 ? '#86EFAC' : disqRisk <= 30 ? '#FDE68A' : '#FCA5A5';
  const timelineItems = compAllExpiries();
  const timeBuckets = [
    { nm: 'Expired / missing', test: d => d === null || d < 0, badge: 'br' },
    { nm: 'Next 7 days',       test: d => d !== null && d >= 0 && d <= 7, badge: 'br' },
    { nm: 'Next 30 days',      test: d => d !== null && d > 7 && d <= 30, badge: 'ba' },
    { nm: 'Next 90 days',      test: d => d !== null && d > 30 && d <= 90, badge: 'bb' },
    { nm: 'Next 180 days',     test: d => d !== null && d > 90 && d <= 180, badge: 'bg' },
  ];

  const person = (profile.contactPerson || '').split(' ')[0] || 'there';
  const hour = new Date().getHours();

  const tabs = [
    { key: 'readiness', label: 'Readiness', icon: 'ti-gauge' },
    { key: 'match',     label: 'Tender Match', icon: 'ti-git-compare' },
    { key: 'timeline',  label: 'Timeline', icon: 'ti-calendar-time' },
    { key: 'people',    label: 'People & Plant', icon: 'ti-users-group' },
    { key: 'vault',     label: 'Vault', icon: 'ti-lock-square' },
    { key: 'details',   label: 'Company Details', icon: 'ti-id-badge-2' },
    { key: 'filler',    label: 'Form Filler™', icon: 'ti-forms' },
  ];

  const updateVault = (id, field, val) => {
    setVaultData(prev => ({ ...prev, [id]: { ...prev[id], [field]: val } }));
  };
  const updateProfile = (id, val) => {
    setProfile(prev => ({ ...prev, [id]: val }));
  };

  return (
    <div className="page active" id="page-compliance">
      <div className="ph-row">
        <div className="ph">
          <h1>AI Compliance Officer</h1>
          <p>Continuously monitors, predicts, verifies and prepares every compliance requirement — so you always know if you're ready to bid</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="badge bgo" style={{ fontSize: 10 }}>
            <i className="ti ti-shield-check"></i> Always on
          </span>
        </div>
      </div>
      <div className="tricolour" style={{ marginBottom: '.875rem' }}></div>

      {/* Tab Bar */}
      <div className="tab-bar" style={{ flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
            <i className={`ti ${t.icon}`}></i> {t.label}
          </button>
        ))}
      </div>

      {/* ══ READINESS ══ */}
      {activeTab === 'readiness' && (
        <div>
          <div className="g2" style={{ alignItems: 'stretch', marginBottom: '1rem' }}>
            {/* Score Ring */}
            <div className="card" style={{ margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
              <div style={{ width: 160, height: 160, borderRadius: '50%', background: `conic-gradient(${overallColor} ${deg}deg, var(--border) ${deg}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 126, height: 126, borderRadius: '50%', background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 38, fontWeight: 800, color: overallColor, lineHeight: 1 }}>{overall}%</div>
                  <div style={{ fontSize: 8.5, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 700, marginTop: 3 }}>Tender Readiness</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--ink3)', marginTop: '.75rem', textAlign: 'center' }}>
                Live score — computed from your vault ({vaultPct}%), company details ({profPct}%), workforce, plant and supply chain. It rises as you complete them.
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: '.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {clients.map(c => (
                  <span key={c.nm} style={{ fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 14, background: 'var(--offwhite)', border: '1px solid var(--border)', color: 'var(--navy)' }}>
                    {c.nm} <b style={{ color: scoreColor(c.v) }}>{c.v}%</b>
                  </span>
                ))}
              </div>
            </div>

            {/* AI Brief */}
            <div className="card" style={{ margin: 0, background: 'linear-gradient(160deg,#0F2540,#1A3A5C)', border: '1px solid rgba(201,168,76,.25)' }}>
              <div className="ct" style={{ color: 'white', borderColor: 'rgba(255,255,255,.1)' }}>
                <i className="ti ti-robot" style={{ color: 'var(--gold)' }}></i> AI Compliance Officer
                <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: '#86EFAC' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }}></span> Monitoring
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,.85)', lineHeight: 1.6 }}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: 'white', marginBottom: 8 }}>
                  Good {hour < 12 ? 'morning' : 'day'}, {person}. Current readiness: <span style={{ color: overall >= 85 ? '#86EFAC' : overall >= 65 ? '#FDE68A' : '#FCA5A5' }}>{overall}%</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '.1em', fontWeight: 700, marginBottom: 6 }}>Today's priorities</div>
                <ul style={{ paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {expired > 0 && <li><b style={{ color: '#FCA5A5' }}>{expired} vault document(s) expired</b> — renew before any submission.</li>}
                  {expSoon > 0 && <li>{expSoon} vault document(s) expire within 30 days.</li>}
                  {missingVault.length > 0 && <li>{missingVault.length} standard tender documents not yet in vault ({missingVault.slice(0, 3).map(m => m.name.split(' ')[0]).join(', ')}{missingVault.length > 3 ? '…' : ''}).</li>}
                  {empIssues > 0 && <li>{empIssues} employee certificate issue(s) — check People & Plant before crew mobilisation.</li>}
                  {eqIssues > 0 && <li>{eqIssues} equipment item(s) expired/due — inspection, insurance or licence.</li>}
                  {!expired && !expSoon && !missingVault.length && !empIssues && !eqIssues && <li>No outstanding compliance actions. You are ready to bid.</li>}
                </ul>
                <div style={{ marginTop: 10, paddingTop: 9, borderTop: '1px solid rgba(255,255,255,.12)', fontSize: 11.5 }}>
                  Estimated administrative disqualification risk on a typical public tender: <b style={{ color: disqColor }}>{disqRisk}%</b>
                </div>
              </div>
            </div>
          </div>

          {/* Category Grid */}
          <div className="card">
            <div className="ct">
              <i className="ti ti-category"></i> Compliance by category
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink3)' }}>click any score for why & how to fix</span>
            </div>
            <div className="comp-cat-grid">
              {cats.map((c, i) => {
                const cc = scoreColor(c.v);
                return (
                  <div key={c.id} className="comp-cat" onClick={() => setCatDetail(catDetail === i ? null : i)}>
                    <span className="comp-cat-nm">{c.nm}</span>
                    <span className="comp-cat-v" style={{ color: cc }}>{c.v}</span>
                  </div>
                );
              })}
            </div>
            {catDetail !== null && (() => {
              const c = cats[catDetail];
              const cc = scoreColor(c.v);
              return (
                <div className="health-detail visible" style={{ marginTop: '.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 46, height: 46, borderRadius: '50%', border: `3px solid ${cc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800, color: 'var(--navy)' }}>{c.v}</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--navy)' }}>{c.nm} compliance</div>
                    </div>
                    <button className="btn btn-outline" style={{ fontSize: 11 }} onClick={() => setCatDetail(null)}><i className="ti ti-x"></i> Close</button>
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 4 }}>Why this score</div>
                  <p style={{ fontSize: 12.5, color: 'var(--charcoal)', lineHeight: 1.65, marginBottom: '.875rem' }}>{c.why}</p>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 4 }}>How to fix</div>
                  <p style={{ fontSize: 12.5, color: 'var(--green)', fontWeight: 600, lineHeight: 1.55 }}>{c.fix}</p>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ══ TENDER MATCH ══ */}
      {activeTab === 'match' && (
        <div>
          <div className="card" style={{ background: 'rgba(30,107,60,.05)', borderColor: 'rgba(30,107,60,.25)' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <i className="ti ti-git-compare" style={{ fontSize: 22, color: 'var(--green)', flexShrink: 0, marginTop: 2 }}></i>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', marginBottom: 3 }}>Tender Compliance Matching Engine</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink2)', lineHeight: 1.6 }}>
                  Paste a tender (or pull the one you analysed in Tender Intelligence). The AI extracts every required document, compares it against your vault, company details, people and plant — then predicts your <strong>administrative disqualification risk</strong> and builds the submission checklist.
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="ct"><i className="ti ti-file-search"></i> Tender to check</div>
            <textarea className="fta" id="match-paste" placeholder="Paste the tender notice / conditions / returnable schedule here..." style={{ minHeight: 120 }}></textarea>
            <div style={{ display: 'flex', gap: '.5rem', marginTop: '.625rem', flexWrap: 'wrap' }}>
              <button className="btn btn-navy" style={{ fontSize: 12 }}><i className="ti ti-scan"></i> Check my readiness for this tender</button>
              <button className="btn btn-outline" style={{ fontSize: 12 }}><i className="ti ti-download"></i> Pull from Tender Intelligence</button>
            </div>
          </div>
          <div className="card">
            <div className="ct"><i className="ti ti-brain"></i> Compliance Memory — what clients usually ask for</div>
            {COMP_MEMORY.map((m, i) => (
              <div key={i} className="tl-item">
                <span className="tl-dot" style={{ background: 'var(--gold)' }}></span>
                <span className="tl-what"><b>{m.client}:</b> {m.pat}</span>
              </div>
            ))}
            <div style={{ fontSize: 10, color: 'var(--ink4)', marginTop: '.5rem' }}>
              <i className="ti ti-info-circle"></i> Patterns seed from industry norms and sharpen automatically with every tender your company submits.
            </div>
          </div>
        </div>
      )}

      {/* ══ TIMELINE ══ */}
      {activeTab === 'timeline' && (
        <div className="card">
          <div className="ct"><i className="ti ti-calendar-time"></i> Compliance timeline — everything that expires, in order</div>
          {timeBuckets.map(b => {
            const its = timelineItems.filter(i => b.test(i.days)).sort((a, z) => (a.days ?? -999) - (z.days ?? -999));
            return (
              <div key={b.nm} className="tl-bucket">
                <div className="tl-head">
                  <span className={`badge ${b.badge}`}>{its.length}</span> {b.nm}
                </div>
                {its.length ? its.map((item, i) => {
                  const cl = expClass(item.days);
                  const col = cl === 'bad' ? '#DC2626' : cl === 'warn' ? '#D97706' : '#1E6B3C';
                  const when = item.days === null ? 'MISSING' : item.days < 0 ? `${Math.abs(item.days)}d overdue` : `${item.days}d`;
                  return (
                    <div key={i} className="tl-item">
                      <span className="tl-dot" style={{ background: col }}></span>
                      <span className="tl-what"><b>{item.what}</b> · {item.who}</span>
                      <span className="tl-when" style={{ color: col }}>{when}</span>
                    </div>
                  );
                }) : <div className="tl-empty">Nothing in this window.</div>}
              </div>
            );
          })}
          <div style={{ fontSize: 10.5, color: 'var(--ink4)', marginTop: '.5rem' }}>
            <i className="ti ti-info-circle"></i> Built live from your vault expiry dates plus workforce, equipment and statutory items. Construction companies live on expiry dates — this is the single view of all of them.
          </div>
        </div>
      )}

      {/* ══ PEOPLE & PLANT ══ */}
      {activeTab === 'people' && (
        <div>
          {/* Employees */}
          <div className="card">
            <div className="ct">
              <i className="ti ti-users-group"></i> Employee compliance
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink3)' }} id="emp-count">
                {EMP_SEED.length} employees · {EMP_SEED.filter(e => Object.values(e.certs).some(v => expClass(daysTo(v)) !== 'ok')).length} need attention
              </span>
            </div>
            {EMP_SEED.map((e, i) => {
              const entries = Object.entries(e.certs);
              const worst = entries.reduce((w, [k, v]) => { const c = expClass(daysTo(v)); return c === 'bad' ? 'bad' : (c === 'warn' && w !== 'bad' ? 'warn' : w); }, 'ok');
              const verdict = worst === 'bad'
                ? <span style={{ color: '#DC2626' }}><i className="ti ti-ban"></i> Cannot legally be deployed — resolve red items first</span>
                : worst === 'warn'
                  ? <span style={{ color: '#D97706' }}><i className="ti ti-alert-triangle"></i> Deployable — renewals due soon</span>
                  : <span style={{ color: '#1E6B3C' }}><i className="ti ti-check"></i> Fully compliant — deployable</span>;
              return (
                <div key={i} className="pp-row">
                  <div className="pp-avatar" style={{ background: e.col }}>{initials(e.name)}</div>
                  <div style={{ flex: 1 }}>
                    <div className="pp-nm">{e.name}</div>
                    <div className="pp-role">{e.role}</div>
                    <div className="pp-certs">
                      {entries.map(([k, v]) => {
                        const c = expClass(daysTo(v)); const d = daysTo(v);
                        return <span key={k} className={`pp-cert ${c}`}>{k}{v ? (d < 0 ? ' · expired' : d <= 30 ? ` · ${d}d` : '') : ' · missing'}</span>;
                      })}
                    </div>
                    <div className="pp-verdict">{verdict}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Equipment */}
          <div className="card">
            <div className="ct">
              <i className="ti ti-backhoe"></i> Equipment compliance
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink3)' }}>
                {EQ_SEED.length} units · {EQ_SEED.filter(q => Object.values(q.certs).some(v => expClass(daysTo(v)) !== 'ok')).length} flagged
              </span>
            </div>
            {EQ_SEED.map((q, i) => {
              const entries = Object.entries(q.certs);
              const worst = entries.reduce((w, [k, v]) => { const c = expClass(daysTo(v)); return c === 'bad' ? 'bad' : (c === 'warn' && w !== 'bad' ? 'warn' : w); }, 'ok');
              const verdict = worst === 'bad'
                ? <span style={{ color: '#DC2626' }}><i className="ti ti-ban"></i> DO NOT MOBILISE — expired items</span>
                : worst === 'warn'
                  ? <span style={{ color: '#D97706' }}><i className="ti ti-alert-triangle"></i> Mobilise with caution — items due</span>
                  : <span style={{ color: '#1E6B3C' }}><i className="ti ti-check"></i> Cleared to mobilise</span>;
              return (
                <div key={i} className="pp-row">
                  <div className="pp-avatar" style={{ background: 'var(--navy)' }}><i className="ti ti-backhoe"></i></div>
                  <div style={{ flex: 1 }}>
                    <div className="pp-nm">{q.name}</div>
                    <div className="pp-role">{q.type}</div>
                    <div className="pp-certs">
                      {entries.map(([k, v]) => {
                        const c = expClass(daysTo(v)); const d = daysTo(v);
                        return <span key={k} className={`pp-cert ${c}`}>{k}{v ? (d < 0 ? ' · expired' : d <= 30 ? ` · ${d}d` : '') : ' · missing'}</span>;
                      })}
                    </div>
                    <div className="pp-verdict">{verdict}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Suppliers */}
          <div className="card">
            <div className="ct"><i className="ti ti-truck-delivery"></i> Supplier & subcontractor compliance</div>
            {SUP_SEED.map((s, i) => {
              const rc = s.risk <= 20 ? '#1E6B3C' : s.risk <= 45 ? '#D97706' : '#DC2626';
              return (
                <div key={i} className="pp-row">
                  <div className="pp-avatar" style={{ background: rc }}><i className="ti ti-truck"></i></div>
                  <div style={{ flex: 1 }}>
                    <div className="pp-nm">{s.name}</div>
                    <div className="pp-certs">
                      {Object.entries(s.docs).map(([k, v]) => (
                        <span key={k} style={{ fontSize: 8.5, fontWeight: 700, padding: '2px 7px', borderRadius: 10, background: certColor(v), color: certTextColor(v) }}>{k}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 17, fontWeight: 800, color: rc }}>{s.risk}%</div>
                    <div style={{ fontSize: 8.5, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.05em' }}>risk</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ VAULT ══ */}
      {activeTab === 'vault' && (
        <div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'linear-gradient(135deg,#0F2540,#1A3A5C)', border: '1px solid rgba(201,168,76,.25)', borderRadius: 'var(--r-lg)', padding: '1rem 1.2rem', marginBottom: '1rem' }}>
            <i className="ti ti-lock-square" style={{ fontSize: 24, color: 'var(--gold)', flexShrink: 0 }}></i>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'white' }}>Your Company Document Vault</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', lineHeight: 1.5 }}>
                Store your company's tender documents once — COIDA, SARS PIN, CIDB, CSD, B-BBEE and more. The Tender Form Filler™ pulls from this vault to tell anyone on your team exactly what to write on tender forms. Documents are private to your account.
              </div>
            </div>
          </div>
          <div className="card">
            <div className="ct">
              <i className="ti ti-folder-check"></i> Vault documents
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink3)' }} id="vault-count">
                {VAULT_TYPES.filter(t => vaultData[t.id]?.num || vaultData[t.id]?.fileName).length} of {VAULT_TYPES.length} documents in vault
              </span>
            </div>
            {VAULT_TYPES.map(t => {
              const d = vaultData[t.id] || {};
              const has = !!(d.num || d.fileName);
              return (
                <div key={t.id} className="vault-row">
                  <div className={`vault-ic ${has ? 'have' : 'miss'}`}><i className={`ti ${t.icon}`}></i></div>
                  <div style={{ flex: 1, minWidth: 190 }}>
                    <div className="vault-nm">{t.name}</div>
                    <div className="vault-sub">
                      {d.fileName ? <><i className="ti ti-paperclip"></i> {d.fileName}</> : (has ? 'Reference captured' : 'Not yet in vault')}
                      {d.expiry && ` · expires ${d.expiry}`}
                    </div>
                  </div>
                  <div className="vault-inputs">
                    {t.numLabel && (
                      <input type="text" placeholder={t.numLabel} value={d.num || ''} onChange={e => updateVault(t.id, 'num', e.target.value)} />
                    )}
                    {t.expiry && (
                      <input type="date" className="vdate" value={d.expiry || ''} onChange={e => updateVault(t.id, 'expiry', e.target.value)} />
                    )}
                    <button className="btn btn-outline" style={{ fontSize: 9.5, padding: '4px 9px' }}>
                      <i className="ti ti-paperclip"></i> {d.fileName ? 'Replace' : 'Attach'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--ink4)', textAlign: 'center', marginTop: '.25rem' }}>
            <i className="ti ti-info-circle"></i> Vault entries save on this device (and to your account once authenticated). Add each document's reference number — that's what the Form Filler writes onto tender forms.
          </div>
        </div>
      )}

      {/* ══ COMPANY DETAILS ══ */}
      {activeTab === 'details' && (
        <div className="card">
          <div className="ct">
            <i className="ti ti-id-badge-2"></i> Company details — the single source for every tender form
            <button
              className="btn btn-green"
              style={{ marginLeft: 'auto', fontSize: 10, padding: '4px 12px' }}
              onClick={() => { setProfileSaved(true); setTimeout(() => setProfileSaved(false), 2500); }}
            >
              <i className={profileSaved ? 'ti ti-check' : 'ti ti-device-floppy'}></i> {profileSaved ? 'Saved!' : 'Save details'}
            </button>
          </div>
          <div className="pf-grid">
            {PROFILE_FIELDS.map((f, i) => {
              if (f.sec) return <div key={i} className="pf-sec">{f.sec}</div>;
              return (
                <div key={f.id} className="fg">
                  <div className="fl">{f.label}</div>
                  <input className="fi" id={`pf-${f.id}`} placeholder={f.ph} value={profile[f.id] || ''} onChange={e => updateProfile(f.id, e.target.value)} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ FORM FILLER ══ */}
      {activeTab === 'filler' && (
        <div>
          <div className="card" style={{ background: 'rgba(30,107,60,.05)', borderColor: 'rgba(30,107,60,.25)' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <i className="ti ti-wand" style={{ fontSize: 22, color: 'var(--green)', flexShrink: 0, marginTop: 2 }}></i>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', marginBottom: 3 }}>Tender Form Filler™ — anyone can complete the returnables</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink2)', lineHeight: 1.6 }}>
                  Upload or paste the tender's returnable documents (MBD/SBD forms, Form of Offer, declarations). The AI reads every blank field, matches it to your Document Vault and Company Details, and produces a fill guide: <strong>what to write, exactly, in every field</strong> — so a student or new employee can transcribe it in black pen without knowing the company's paperwork.
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="ct"><i className="ti ti-file-upload"></i> Upload tender returnables</div>
            <div className="upload-zone">
              <div className="uz-icon"><i className="ti ti-forms"></i></div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', marginBottom: 3 }}>Drop the tender document / returnable forms — or click to browse</div>
              <div style={{ fontSize: 11, color: 'var(--ink3)', marginBottom: '.625rem' }}>MBD 1, MBD 4, MBD 6.1, MBD 8, MBD 9, SBD forms, Form of Offer & Acceptance, declarations</div>
              <button className="btn btn-navy"><i className="ti ti-upload"></i> Browse files</button>
            </div>
            <div style={{ textAlign: 'center', margin: '.625rem 0', fontSize: 11, color: 'var(--ink4)' }}>— or paste the form text —</div>
            <textarea
              className="fta"
              id="ff-paste"
              placeholder={`Paste the tender's returnable forms here, e.g.\n\nMBD 1 — INVITATION TO BID\nName of bidder: ______________\nCSD Supplier Number: ______________\nB-BBEE Status Level: ____\nTax Compliance PIN: ______________\n...`}
              style={{ minHeight: 120 }}
            ></textarea>
            <button className="btn btn-navy" style={{ marginTop: '.625rem' }}>
              <i className="ti ti-scan"></i> Generate fill guide
            </button>
          </div>
          <div className="card" style={{ background: 'rgba(26,58,92,.04)', border: '1.5px dashed var(--gold)', textAlign: 'center', padding: '1.25rem' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
              <i className="ti ti-lock" style={{ color: 'var(--gold)' }}></i> Premium feature
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink3)', marginBottom: '.75rem' }}>
              The AI Form Filler™ generates a complete, field-by-field fill guide for any government tender returnable document — available on Professional plan.
            </div>
            <button className="btn btn-gold"><i className="ti ti-crown"></i> Upgrade to unlock</button>
          </div>
        </div>
      )}
    </div>
  );
}
