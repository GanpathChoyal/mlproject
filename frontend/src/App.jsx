import { useState } from 'react';
import Dashboard from './components/Dashboard';
import Analyze from './components/Analyze';
import Logs from './components/Logs';
import './index.css';

const ShieldIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);
const ScanIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/>
    <path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const LogIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
  </svg>
);

const NAV = [
  { id: 'dashboard', label: 'Dashboard',    Icon: GridIcon },
  { id: 'analyze',   label: 'Analyze',      Icon: ScanIcon },
  { id: 'logs',      label: 'Event Logs',   Icon: LogIcon  },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <ShieldIcon />
          </div>
          <div>
            <h1>NetGuard</h1>
            <span>IDS Platform v1.0</span>
          </div>
        </div>

        <div className="nav-section-label">Navigation</div>
        {NAV.map(({ id, label, Icon }) => (
          <div
            key={id}
            className={`nav-link ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon />
            {label}
          </div>
        ))}

        <div className="sidebar-footer">
          <div className="status-dot">System Online</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.4rem', fontFamily: 'JetBrains Mono, monospace' }}>
            RF Model · 98% acc
          </div>
        </div>
      </aside>

      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'analyze'   && <Analyze />}
        {activeTab === 'logs'      && <Logs />}
      </main>
    </div>
  );
}

export default App;
