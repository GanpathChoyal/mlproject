import { useState, useEffect } from 'react';
import axios from 'axios';

const PacketIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);
const AlertIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const AccuracyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

function Dashboard() {
  const [stats, setStats] = useState({ total: 0, attacks: 0 });
  const [logs, setLogs] = useState([]);

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    try {
      const resp = await axios.get('/api/logs/?limit=10');
      setStats(resp.data.stats || { total: 0, attacks: 0 });
      setLogs(resp.data.logs || []);
    } catch (e) { console.error(e); }
  };

  const resetSession = async () => {
    if (window.confirm('Clear all prediction logs and reset the dashboard?')) {
      try {
        await axios.post('/api/clear/');
        fetchLogs();
      } catch (e) { console.error(e); }
    }
  };

  const normalPct = stats.total > 0
    ? Math.round(((stats.total - stats.attacks) / stats.total) * 100)
    : 0;

  return (
    <div>
      <div className="header">
        <div>
          <div className="page-title">Dashboard Overview</div>
          <div className="page-subtitle">Real-time network intrusion monitoring</div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span className="live-badge">Live Feed</span>
          <button className="danger" onClick={resetSession}>
            <TrashIcon /> Reset Session
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid-3">
        <div className="card stat-card cyan">
          <div className="stat-icon cyan"><PacketIcon /></div>
          <div className="card-label">Total Packets Evaluated</div>
          <div className="card-value" style={{ color: 'var(--cyan)' }}>
            {stats.total.toLocaleString()}
          </div>
          <div className="card-sub">All-time packet count</div>
        </div>

        <div className="card stat-card red">
          <div className="stat-icon red"><AlertIcon /></div>
          <div className="card-label">Attacks Detected</div>
          <div className="card-value" style={{ color: 'var(--red)' }}>
            {stats.attacks.toLocaleString()}
          </div>
          <div className="card-sub">
            {stats.total > 0 ? `${Math.round((stats.attacks / stats.total) * 100)}% of traffic` : 'No data yet'}
          </div>
        </div>

        <div className="card stat-card green">
          <div className="stat-icon green"><AccuracyIcon /></div>
          <div className="card-label">Model Accuracy</div>
          <div className="card-value" style={{ color: 'var(--green)' }}>98.0%</div>
          <div className="card-sub">Random Forest · KDD99</div>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="section-title">Top Feature Importances</div>
          <div className="bar-chart-container">
            <BarRow label="src_bytes"      percent={85} />
            <BarRow label="dst_bytes"      percent={72} />
            <BarRow label="flag"           percent={60} />
            <BarRow label="same_srv_rate"  percent={45} />
            <BarRow label="diff_srv_rate"  percent={30} />
          </div>
        </div>

        <div className="card">
          <div className="section-title">Attack Type Breakdown</div>
          <div className="bar-chart-container">
            <BarRow label="DoS"   percent={70} danger />
            <BarRow label="Probe" percent={20} amber />
            <BarRow label="R2L"   percent={8}  danger />
            <BarRow label="U2R"   percent={2}  danger />
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--green)', fontFamily: 'JetBrains Mono, monospace' }}>
                {normalPct}%
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Normal Traffic</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--red)', fontFamily: 'JetBrains Mono, monospace' }}>
                {100 - normalPct}%
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Malicious</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Events Table */}
      <div className="card">
        <div className="section-title">Recent Alerts</div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Source IP</th>
                <th>Protocol</th>
                <th>Verdict</th>
                <th>Confidence</th>
                <th>Attack Type</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--muted)', fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace' }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="ip-address">{log.source_ip || '—'}</td>
                  <td style={{ textTransform: 'uppercase', fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--muted)' }}>
                    {log.protocol || '—'}
                  </td>
                  <td>
                    <span className={`badge ${log.label?.toLowerCase() === 'attack' ? 'attack' : log.label?.toLowerCase() === 'probe' ? 'probe' : 'normal'}`}>
                      {log.label}
                    </span>
                  </td>
                  <td>
                    <ConfidenceCell value={log.confidence} isAttack={log.label?.toLowerCase() === 'attack'} />
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                    {log.attack_type || '—'}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state">
                      <span className="empty-state-icon">📡</span>
                      No events yet — run an analysis to see results
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ConfidenceCell({ value, isAttack }) {
  const pct = typeof value === 'number' ? value : parseFloat(value);
  const color = isAttack ? 'var(--red)' : 'var(--green)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <div style={{ flex: 1, height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden', minWidth: '60px' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '2px', transition: 'width 0.5s' }} />
      </div>
      <span style={{ fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', color, minWidth: '42px' }}>
        {pct.toFixed(1)}%
      </span>
    </div>
  );
}

function BarRow({ label, percent, danger, amber }) {
  return (
    <div className="bar-row">
      <div className="bar-label">{label}</div>
      <div className="bar-track">
        <div
          className={`bar-fill${danger ? ' danger' : amber ? ' amber' : ''}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="bar-value">{percent}%</div>
    </div>
  );
}

export default Dashboard;
