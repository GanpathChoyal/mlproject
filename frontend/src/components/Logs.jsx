import { useState, useEffect } from 'react';
import axios from 'axios';

function Logs() {
  const [logs, setLogs]             = useState([]);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading]       = useState(false);

  useEffect(() => { fetchLogs(page); }, [page]);

  const fetchLogs = async (p) => {
    setLoading(true);
    try {
      const resp = await axios.get(`/api/logs/?page=${p}&limit=50`);
      setLogs(resp.data.logs || []);
      setTotalPages(resp.data.total_pages || 1);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const attackCount = logs.filter(l => l.label?.toLowerCase() === 'attack').length;

  return (
    <div>
      <div className="header">
        <div>
          <div className="page-title">Event Logs</div>
          <div className="page-subtitle">Historical prediction audit trail</div>
        </div>
        <button className="ghost" onClick={() => fetchLogs(page)}>
          ↻ Refresh
        </button>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.5rem', fontWeight: 700, color: 'var(--cyan)' }}>
            {logs.length}
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>Records on Page</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Page {page} of {totalPages}</div>
          </div>
        </div>
        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.5rem', fontWeight: 700, color: 'var(--red)' }}>
            {attackCount}
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>Threats on Page</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              {logs.length > 0 ? `${Math.round((attackCount / logs.length) * 100)}% attack rate` : '—'}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="section-title">All Prediction Events</div>
        <div className="table-container">
          {loading ? (
            <div className="empty-state">
              <span className="empty-state-icon">⟳</span>
              Loading events...
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Timestamp</th>
                  <th>Source IP</th>
                  <th>Protocol</th>
                  <th>Verdict</th>
                  <th>Confidence</th>
                  <th>Attack Type</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => {
                  const isAttack = log.label?.toLowerCase() === 'attack';
                  const isProbe  = log.label?.toLowerCase() === 'probe';
                  const conf     = typeof log.confidence === 'number' ? log.confidence : parseFloat(log.confidence);
                  const color    = isAttack ? 'var(--red)' : 'var(--green)';
                  return (
                    <tr key={i}>
                      <td style={{ color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem' }}>
                        {(page - 1) * 50 + i + 1}
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', whiteSpace: 'nowrap' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="ip-address">{log.source_ip || '—'}</td>
                      <td style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--muted)' }}>
                        {log.protocol || '—'}
                      </td>
                      <td>
                        <span className={`badge ${isAttack ? 'attack' : isProbe ? 'probe' : 'normal'}`}>
                          {log.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '60px', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${conf}%`, background: color, borderRadius: '2px' }} />
                          </div>
                          <span style={{ fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', color }}>
                            {conf.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                        {log.attack_type || '—'}
                      </td>
                    </tr>
                  );
                })}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="empty-state">
                        <span className="empty-state-icon">📋</span>
                        No logs found — run an analysis first
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="pagination">
          <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

export default Logs;
