import { useState, useRef } from 'react';
import axios from 'axios';

const UploadIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
  </svg>
);

function Analyze() {
  const [activeTab, setActiveTab] = useState('batch');
  const [file, setFile]           = useState(null);
  const [dragging, setDragging]   = useState(false);
  const [results, setResults]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const fileInputRef              = useRef();

  const [form, setForm] = useState({
    protocol_type: '', service: '', flag: '',
    duration: '0', src_bytes: '0', dst_bytes: '0',
  });
  const [singleResult, setSingleResult] = useState(null);

  /* ── Drag & Drop ── */
  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  };

  /* ── Batch Upload ── */
  const uploadFile = async () => {
    if (!file) return;
    setLoading(true); setResults([]);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const resp = await axios.post('/api/upload/', formData);
      setResults(resp.data.results || []);
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      alert('Upload failed: ' + msg);
    }
    setLoading(false);
  };

  /* ── Manual Predict ── */
  const submitManual = async (e) => {
    e.preventDefault(); setLoading(true); setSingleResult(null);
    try {
      const features = { ...form, src_bytes: parseInt(form.src_bytes), dst_bytes: parseInt(form.dst_bytes), duration: parseInt(form.duration) };
      const resp = await axios.post('/api/predict/', { features });
      setSingleResult(resp.data);
    } catch (err) { alert('Prediction failed.'); }
    setLoading(false);
  };

  /* ── Stats from batch results ── */
  const attackCount  = results.filter(r => r.prediction === 'Attack').length;
  const normalCount  = results.filter(r => r.prediction === 'Normal').length;
  const avgConf      = results.length > 0 ? (results.reduce((s, r) => s + r.confidence, 0) / results.length).toFixed(1) : '—';

  return (
    <div>
      <div className="header">
        <div>
          <div className="page-title">Analyze Network Traffic</div>
          <div className="page-subtitle">ML-powered packet classification engine</div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'batch' ? 'active' : ''}`} onClick={() => setActiveTab('batch')}>
          📂 Batch CSV Analysis
        </button>
        <button className={`tab-btn ${activeTab === 'manual' ? 'active' : ''}`} onClick={() => setActiveTab('manual')}>
          🔬 Manual Payload
        </button>
      </div>

      {/* ── BATCH ── */}
      {activeTab === 'batch' && (
        <div>
          <div className="card">
            <div className="section-title">Upload Packet Capture File</div>
            <div
              className={`dropzone ${dragging ? 'active' : ''}`}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onClick={() => fileInputRef.current.click()}
            >
              <input type="file" accept=".csv" ref={fileInputRef} style={{ display: 'none' }} onChange={(e) => setFile(e.target.files[0])} />
              <span className="dropzone-icon">
                <UploadIcon />
              </span>
              {file ? (
                <p>Selected: <strong>{file.name}</strong><br /><span style={{ fontSize: '0.75rem' }}>{(file.size / 1024).toFixed(1)} KB — click to change</span></p>
              ) : (
                <p>
                  <strong style={{ color: 'var(--cyan)' }}>Click to browse</strong> or drag & drop your CSV<br />
                  <span style={{ fontSize: '0.75rem' }}>Supports KDD-format network traffic CSVs</span>
                </p>
              )}
            </div>
            <button onClick={uploadFile} disabled={!file || loading}>
              {loading ? '⟳  Analyzing...' : '⚡️  Run Analysis'}
            </button>
          </div>

          {/* Results */}
          {results.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              {/* Summary Row */}
              <div className="grid-3" style={{ marginBottom: '1rem' }}>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div className="card-label">Total Rows</div>
                  <div className="card-value" style={{ color: 'var(--cyan)' }}>{results.length}</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div className="card-label">Attacks</div>
                  <div className="card-value" style={{ color: 'var(--red)' }}>{attackCount}</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                  <div className="card-label">Normal</div>
                  <div className="card-value" style={{ color: 'var(--green)' }}>{normalCount}</div>
                </div>
              </div>

              <div className="card">
                <div className="section-title">
                  Batch Results
                  <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 400 }}>
                    Avg confidence: {avgConf}%
                  </span>
                </div>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Verdict</th>
                        <th>Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r, i) => (
                        <tr key={i}>
                          <td style={{ color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem' }}>{r.row}</td>
                          <td>
                            <span className={`badge ${r.prediction.toLowerCase() === 'attack' ? 'attack' : 'normal'}`}>
                              {r.prediction}
                            </span>
                          </td>
                          <td>
                            <ConfidenceBar value={r.confidence} isAttack={r.prediction === 'Attack'} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MANUAL ── */}
      {activeTab === 'manual' && (
        <div className="card">
          <div className="section-title">Input Feature Values</div>
          <form onSubmit={submitManual}>
            <div className="grid-3">
              <div className="form-group">
                <label>Protocol Type</label>
                <input type="text" value={form.protocol_type} onChange={e => setForm({ ...form, protocol_type: e.target.value })} placeholder="tcp / udp / icmp" required />
              </div>
              <div className="form-group">
                <label>Service</label>
                <input type="text" value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} placeholder="http / ftp / ssh" required />
              </div>
              <div className="form-group">
                <label>Flag</label>
                <input type="text" value={form.flag} onChange={e => setForm({ ...form, flag: e.target.value })} placeholder="SF / S0 / REJ" required />
              </div>
              <div className="form-group">
                <label>Duration (ms)</label>
                <input type="number" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Source Bytes</label>
                <input type="number" value={form.src_bytes} onChange={e => setForm({ ...form, src_bytes: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Destination Bytes</label>
                <input type="number" value={form.dst_bytes} onChange={e => setForm({ ...form, dst_bytes: e.target.value })} required />
              </div>
            </div>
            <button type="submit" disabled={loading}>
              {loading ? '⟳  Evaluating...' : '🔬  Evaluate Payload'}
            </button>
          </form>

          {singleResult && (
            <div className={`result-box ${singleResult.prediction === 'Attack' ? 'attack' : 'normal'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '0.5rem', fontFamily: 'JetBrains Mono, monospace' }}>
                    Analysis Verdict
                  </div>
                  <div className="result-verdict" style={{ color: singleResult.prediction === 'Attack' ? 'var(--red)' : 'var(--green)' }}>
                    {singleResult.prediction === 'Attack' ? '⚠ THREAT DETECTED' : '✓ TRAFFIC NORMAL'}
                  </div>
                  <span className={`badge ${singleResult.prediction === 'Attack' ? 'attack' : 'normal'}`} style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
                    {singleResult.prediction}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '0.3rem', fontFamily: 'JetBrains Mono, monospace' }}>
                    Confidence
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: singleResult.prediction === 'Attack' ? 'var(--red)' : 'var(--green)' }}>
                    {singleResult.confidence}%
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${singleResult.confidence}%`,
                    background: singleResult.prediction === 'Attack' ? 'linear-gradient(90deg,var(--red),rgba(255,100,100,0.5))' : 'linear-gradient(90deg,var(--green),rgba(0,229,160,0.5))',
                    borderRadius: '3px',
                    transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
                  }} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ConfidenceBar({ value, isAttack }) {
  const pct   = typeof value === 'number' ? value : parseFloat(value);
  const color = isAttack ? 'var(--red)' : 'var(--green)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <div style={{ flex: 1, height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden', minWidth: '70px' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '3px', transition: 'width 0.5s' }} />
      </div>
      <span style={{ fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', color, minWidth: '45px' }}>
        {pct.toFixed(1)}%
      </span>
    </div>
  );
}

export default Analyze;
