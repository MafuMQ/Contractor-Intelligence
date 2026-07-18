import React, { useState } from 'react';

// ─── DUMMY DATA ──────────────────────────────────────────────────────────────
const DUMMY_BOQ = [
  { row: 1, page: 1, item: '1.1', description: 'General: Preliminary and general items — project office, attendance, signage, temporary services', unit: 'sum', qty: 1, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 2, page: 1, item: '1.2', description: 'Site establishment and removal', unit: 'sum', qty: 1, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 3, page: 2, item: '2.1', description: 'Excavate in all materials for trench, depth not exceeding 1.5m', unit: 'm³', qty: 420, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 4, page: 2, item: '2.2', description: 'Extra over for excavation in soft rock', unit: 'm³', qty: 85, rate: '', amount: '', confidence: 'medium', status: 'review', notes: 'Unit confirmed; verify qty against drawing' },
  { row: 5, page: 2, item: '2.3', description: '315mm dia HDPE pipe, Class 10, laid and jointed in trench', unit: 'm', qty: 1240, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 6, page: 2, item: '2.4', description: 'Sand bedding and surround to pipe, 150mm all round', unit: 'm³', qty: 280, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 7, page: 3, item: '3.1', description: 'Backfill trench with selected imported material, compacted to 95% Mod AASHTO', unit: 'm³', qty: 390, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 8, page: 3, item: '3.2', description: 'Break out and reinstate asphalt surface, 50mm thickness (existing road)', unit: 'm²', qty: 640, rate: '', amount: '', confidence: 'medium', status: 'review', notes: 'Thickness not stated — defaulted to 50mm; verify' },
  { row: 9, page: 3, item: 'PC', description: 'Carried forward to summary page 1', unit: '', qty: null, rate: '', amount: '', confidence: 'low', status: 'review', notes: 'Carry-forward row — no quantity' },
  { row: 10, page: 4, item: '4.1', description: 'Concrete manholes 900mm diameter, depth n.e. 1.5m, complete with frame and cover', unit: 'no', qty: 12, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
  { row: 11, page: 4, item: '4.2', description: 'Extra over for depth in excess of 1.5m — per 0.25m increment', unit: 'no', qty: 4, rate: '', amount: '', confidence: 'medium', status: 'ok', notes: '' },
  { row: 12, page: 4, item: '4.3', description: 'HDPE saddle connections to existing pipe', unit: 'no', qty: 28, rate: '', amount: '', confidence: 'high', status: 'ok', notes: '' },
];

const SUMMARY = {
  total: 12,
  high: 8,
  medium: 3,
  low: 1,
  review: 3,
  pages: 4,
  accuracy: 75,
};

// ─────────────────────────────────────────────────────────────────────────────

export default function BOQConversion() {
  const [step, setStep] = useState('upload'); // 'upload' | 'results'
  const [mode, setMode] = useState('preserve');
  const [pastedText, setPastedText] = useState('');
  const [filter, setFilter] = useState('all');

  const modeLabels = { preserve: 'Preserve Layout', clean: 'Clean BOQ', audit: 'Audit Mode' };

  const confidenceStyle = (c) => {
    if (c === 'high') return { background: '#D1FAE5', color: '#065F46' };
    if (c === 'medium') return { background: '#FEF3C7', color: '#92400E' };
    return { background: '#FFE4D5', color: '#9A3412' };
  };

  const statusStyle = (s) => {
    if (s === 'ok') return { background: '#D1FAE5', color: '#065F46' };
    return { background: '#FEE2E2', color: '#991B1B' };
  };

  const filteredBOQ = filter === 'review'
    ? DUMMY_BOQ.filter(r => r.status === 'review')
    : DUMMY_BOQ;

  const flaggedRows = DUMMY_BOQ.filter(r => r.status === 'review');

  return (
    <div className="page active" id="page-boq">
      <div className="ph-row">
        <div className="ph">
          <h1>BOQ Conversion Intelligence™</h1>
          <p>Convert a PDF Bill of Quantities into a clean, auditable Excel file — faithfully, without altering tender values</p>
        </div>
        <span className="badge bgo" style={{ fontSize: 10 }}>
          <i className="ti ti-table-import"></i> Premium
        </span>
      </div>
      <div className="tricolour" style={{ marginBottom: '.75rem' }}></div>

      {/* Integrity Disclaimer */}
      <div style={{ display: 'flex', gap: 11, background: '#FFFBEB', border: '1px solid #FDE68A', borderLeft: '4px solid var(--gold)', borderRadius: 'var(--r-md)', padding: '12px 14px', marginBottom: '1rem', fontSize: 11.5, color: '#78350F', lineHeight: 1.55 }}>
        <i className="ti ti-shield-lock" style={{ fontSize: 20, color: 'var(--gold)', flexShrink: 0, marginTop: 1 }}></i>
        <div>
          <strong>Integrity guarantee.</strong> Contractor Intelligence SA converts BOQs from PDF to Excel as faithfully as possible. Users must review flagged rows before pricing or submission. The system does not intentionally alter tender quantities, descriptions, rates, or amounts. When the parser is unsure, it preserves the original extracted text and flags the row <em>Needs Review</em> rather than guessing.
        </div>
      </div>

      {step === 'upload' && (
        <div>
          {/* Step 1: Upload */}
          <div className="card">
            <div className="ct"><i className="ti ti-file-upload"></i> Step 1 — Upload PDF Bill of Quantities</div>
            <div className="upload-zone">
              <div className="uz-icon"><i className="ti ti-file-type-pdf"></i></div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', marginBottom: 3 }}>Drop your PDF BOQ here — or click to browse</div>
              <div style={{ fontSize: 11, color: 'var(--ink3)', marginBottom: '.625rem' }}>
                Text-based PDF, multi-page and landscape supported. Scanned PDFs use OCR (flagged for verification).
              </div>
              <button className="btn btn-navy"><i className="ti ti-upload"></i> Upload PDF</button>
            </div>
            <div style={{ textAlign: 'center', margin: '.625rem 0', fontSize: 11, color: 'var(--ink4)' }}>
              — or paste BOQ text (one item per line: item, description, unit, qty, rate, amount) —
            </div>
            <textarea
              className="fta"
              value={pastedText}
              onChange={e => setPastedText(e.target.value)}
              placeholder={`e.g.\n3.1.1   Excavate in all materials for trench, depth n.e. 1.5m   m³   420\n3.1.2   Extra over for excavation in soft rock   m³   85\n3.2.1   315mm dia HDPE pipe, Class 10, laid and jointed   m   1240\nCarried forward`}
              style={{ minHeight: 120 }}
            />
          </div>

          {/* Step 2: Mode */}
          <div className="card">
            <div className="ct"><i className="ti ti-adjustments"></i> Step 2 — Choose conversion mode</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.75rem' }}>
              {[
                { key: 'preserve', icon: 'ti-layout-list', title: 'Preserve Layout', desc: 'Best for tender submission. Recreates the BOQ as close to the original PDF layout as possible, row order intact.', cols: 'Page · Row · Text · Item · Desc · Unit · Qty · Rate · Amount · Notes · Status' },
                { key: 'clean', icon: 'ti-table', title: 'Clean BOQ', desc: 'Best for pricing. Structures the BOQ into clean pricing columns with section grouping and confidence scores.', cols: 'Section · Item · Desc · Unit · Qty · Rate · Amount · Page · Confidence · Status' },
                { key: 'audit', icon: 'ti-list-search', title: 'Audit Mode', desc: 'Best for checking accuracy. Produces the converted BOQ plus a full extraction audit log for verification.', cols: 'Converted BOQ + Extraction Audit Log (page, confidence, issues, original text)' },
              ].map(m => (
                <div
                  key={m.key}
                  onClick={() => setMode(m.key)}
                  style={{
                    border: `2px solid ${mode === m.key ? 'var(--green)' : 'var(--border)'}`,
                    borderRadius: 'var(--r-lg)', padding: '1rem', cursor: 'pointer',
                    transition: 'border-color .15s, box-shadow .15s, transform .12s',
                    background: mode === m.key ? 'rgba(30,107,60,.03)' : 'white',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                >
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: mode === m.key ? 'var(--green)' : 'var(--navy)', color: mode === m.key ? 'white' : 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: '.625rem' }}>
                    <i className={`ti ${m.icon}`}></i>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--navy)', marginBottom: 4 }}>{m.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink2)', lineHeight: 1.5, marginBottom: '.5rem' }}>{m.desc}</div>
                  <div style={{ fontSize: 9, color: 'var(--ink4)', background: 'var(--offwhite)', padding: '5px 7px', borderRadius: 5, lineHeight: 1.4 }}>{m.cols}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '.5rem', marginTop: '.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-navy"
                onClick={() => setStep('results')}
                style={{ fontSize: 12 }}
              >
                <i className="ti ti-transform"></i> Convert to Excel
              </button>
              <span style={{ fontSize: 11, color: 'var(--ink3)' }}>
                Mode: <strong>{modeLabels[mode]}</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {step === 'results' && (
        <div>
          {/* Summary */}
          <div className="card">
            <div className="ct">
              <i className="ti ti-gauge"></i> Conversion summary
              <span style={{ marginLeft: 8 }} className="badge bgo">{modeLabels[mode]}</span>
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink3)' }}>
                {new Date().toLocaleString('en-ZA')}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '.625rem' }}>
              {[
                { v: SUMMARY.total, l: 'Total Rows', c: 'var(--navy)' },
                { v: SUMMARY.high, l: 'High Confidence', c: '#10B981' },
                { v: SUMMARY.medium, l: 'Med. Confidence', c: '#F59E0B' },
                { v: SUMMARY.low, l: 'Low Confidence', c: '#EF4444' },
                { v: SUMMARY.review, l: 'Needs Review', c: '#EF4444' },
                { v: `${SUMMARY.accuracy}%`, l: 'Est. Accuracy', c: 'var(--green)' },
              ].map((s, i) => (
                <div key={i} style={{ background: 'var(--offwhite)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '.75rem', textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1, color: s.c }}>{s.v}</div>
                  <div style={{ fontSize: 9.5, color: 'var(--ink3)', marginTop: 3, lineHeight: 1.25 }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Review Flags */}
          {flaggedRows.length > 0 && (
            <div className="card" style={{ border: '1px solid #FDE68A', background: '#FFFBEB' }}>
              <div className="ct" style={{ color: '#92400E' }}>
                <i className="ti ti-flag"></i> Review flags — {flaggedRows.length} rows need attention
              </div>
              {flaggedRows.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', padding: '8px 0', borderBottom: i < flaggedRows.length - 1 ? '1px solid var(--border)' : 'none', fontSize: 11 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--ink3)', background: 'var(--offwhite)', padding: '2px 7px', borderRadius: 4, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    p.{r.page} row {r.row}
                  </span>
                  <div style={{ flex: 1, color: 'var(--charcoal)' }}>
                    <strong>{r.item}</strong> — {r.description.substring(0, 60)}...
                  </div>
                  <div style={{ fontSize: 10, color: '#92400E', flexShrink: 0 }}>{r.notes}</div>
                </div>
              ))}
            </div>
          )}

          {/* Preview Table */}
          <div className="card">
            <div className="ct">
              <i className="ti ti-eye"></i> Extraction preview
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
                <button className="btn btn-green" style={{ fontSize: 10, padding: '4px 10px' }}>
                  <i className="ti ti-file-spreadsheet"></i> Download XLSX
                </button>
                <button className="btn btn-outline" style={{ fontSize: 10, padding: '4px 10px' }}>
                  <i className="ti ti-clipboard-list"></i> Audit report
                </button>
                <button className="btn btn-outline" style={{ fontSize: 10, padding: '4px 10px' }}>
                  <i className="ti ti-device-floppy"></i> Save to project
                </button>
              </div>
            </div>

            {/* Filter */}
            <div style={{ display: 'flex', gap: 6, marginBottom: '.75rem', flexWrap: 'wrap' }}>
              {[{ key: 'all', label: `All rows (${DUMMY_BOQ.length})` }, { key: 'review', label: `Needs review (${flaggedRows.length})` }].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`btn ${filter === f.key ? 'btn-navy' : 'btn-outline'}`}
                  style={{ fontSize: 10, padding: '4px 10px' }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div style={{ overflowX: 'auto', maxHeight: 480, overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10.5, minWidth: 760 }}>
                <thead>
                  <tr>
                    {['Page', 'Item', 'Description', 'Unit', 'Qty', 'Rate (R)', 'Amount (R)', 'Confidence', 'Status', 'Notes'].map(h => (
                      <th key={h} style={{ background: 'var(--navy)', color: 'white', padding: '7px 9px', textAlign: 'left', fontWeight: 600, position: 'sticky', top: 0, whiteSpace: 'nowrap', zIndex: 1 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBOQ.map((row, i) => (
                    <tr key={row.row} style={{ background: row.status === 'review' ? '#FFFEF5' : i % 2 === 0 ? 'white' : 'var(--offwhite)' }}>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--charcoal)' }}>{row.page}</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--charcoal)', fontWeight: 600 }}>{row.item}</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--charcoal)', minWidth: 240, maxWidth: 340, whiteSpace: 'normal' }}>{row.description}</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--charcoal)' }}>{row.unit}</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--charcoal)' }}>{row.qty ?? '—'}</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--ink4)' }}>—</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--ink4)' }}>—</td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top' }}>
                        <span style={{ display: 'inline-block', padding: '1px 6px', borderRadius: 4, fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.03em', ...confidenceStyle(row.confidence) }}>
                          {row.confidence}
                        </span>
                      </td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top' }}>
                        <span style={{ display: 'inline-block', padding: '1px 6px', borderRadius: 4, fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.03em', ...statusStyle(row.status) }}>
                          {row.status === 'ok' ? 'OK' : 'Review'}
                        </span>
                      </td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 9px', verticalAlign: 'top', color: 'var(--ink3)', fontSize: 10 }}>{row.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '.625rem', display: 'flex', gap: '.5rem' }}>
              <button className="btn btn-outline" onClick={() => setStep('upload')} style={{ fontSize: 11 }}>
                <i className="ti ti-refresh"></i> Convert another
              </button>
            </div>
          </div>

          {/* Premium upsell */}
          <div className="card" style={{ background: 'rgba(26,58,92,.04)', border: '1.5px dashed var(--gold)', textAlign: 'center', padding: '1.25rem', marginTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
              <i className="ti ti-lock" style={{ color: 'var(--gold)' }}></i> Live AI conversion — Premium feature
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink3)', marginBottom: '.75rem' }}>
              The demo above shows a static preview. On the Professional plan, the AI actually reads your uploaded PDF and converts it into a real XLSX file — instantly downloadable.
            </div>
            <button className="btn btn-gold"><i className="ti ti-crown"></i> Upgrade to Professional</button>
          </div>
        </div>
      )}
    </div>
  );
}
