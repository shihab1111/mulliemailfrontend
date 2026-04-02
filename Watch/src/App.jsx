import { useState, useEffect } from 'react';
import './App.css'

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: true });
}
function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso)) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function App() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('https://mullibackend.onrender.com/api/v1/waitlists/get');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        setError('Could not load waitlist. Make sure the server is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filtered = users
    .filter(u => u.email.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortBy === 'newest'
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt)
    );

  const today = users.filter(u => new Date(u.createdAt).toDateString() === new Date().toDateString()).length;
  const thisWeek = users.filter(u => (Date.now() - new Date(u.createdAt)) < 7 * 86400 * 1000).length;

  const copyEmail = (email) => {
    navigator.clipboard.writeText(email);
    setCopied(email);
    setTimeout(() => setCopied(null), 1500);
  };

  const exportCSV = () => {
    const rows = [['#', 'Email', 'Date', 'Time'], ...filtered.map((u, i) => [i + 1, u.email, formatDate(u.createdAt), formatTime(u.createdAt)])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'mulli-waitlist.csv';
    a.click();
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #111827 0%, #0f172a 100%)',
      color: '#fff',
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 3px; }
        .stat-card {
          background: rgba(30, 41, 59, 0.5);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 20px 24px;
          position: relative;
          overflow: hidden;
          transition: border-color 0.2s;
        }
        .stat-card:hover { border-color: rgba(79,209,197,0.3); }
        .stat-card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(79,209,197,0.4), transparent);
        }
        .table-row {
          display: grid;
          grid-template-columns: 48px 1fr 180px 100px 48px;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          transition: background 0.15s;
        }
        .table-row:hover { background: rgba(79,209,197,0.04); }
        .table-row:last-child { border-bottom: none; }
        .badge {
          background: rgba(79,209,197,0.12);
          color: #4FD1C5;
          border: 1px solid rgba(79,209,197,0.25);
          border-radius: 20px;
          padding: 3px 10px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.03em;
          white-space: nowrap;
          display: inline-block;
        }
        .copy-btn {
          width: 32px; height: 32px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #a1a1aa;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .copy-btn:hover { background: rgba(79,209,197,0.1); border-color: #4FD1C5; color: #4FD1C5; }
        .search-input {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: #fff;
          padding: 10px 16px 10px 42px;
          font-size: 14px;
          outline: none;
          width: 280px;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        .search-input:focus { border-color: rgba(79,209,197,0.5); }
        .search-input::placeholder { color: #71717a; }
        .sort-select {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #ccc;
          border-radius: 12px; padding: 10px 14px; font-size: 13px;
          outline: none; cursor: pointer; font-family: inherit;
          transition: all 0.2s;
        }
        .sort-select:focus { border-color: rgba(79,209,197,0.5); }
        .export-btn {
          background: rgba(79,209,197,0.1);
          border: 1px solid rgba(79,209,197,0.3);
          color: #4FD1C5;
          border-radius: 10px;
          padding: 10px 18px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .export-btn:hover { background: rgba(79,209,197,0.2); border-color: #4FD1C5; }
        .skeleton {
          background: linear-gradient(90deg, #161616 25%, #1e1e1e 50%, #161616 75%);
          background-size: 200% 100%;
          animation: shimmer 1.2s infinite;
          border-radius: 6px;
          display: inline-block;
        }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .pulse-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #4FD1C5; box-shadow: 0 0 8px #4FD1C5;
          animation: pulse 2s infinite;
          flex-shrink: 0;
        }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        @media (max-width: 1024px) {
          .table-row { grid-template-columns: 48px 1fr 120px 100px 48px; gap: 8px; }
          .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .table-row { grid-template-columns: 40px 1fr 90px 40px; }
          .col-date { display: none; }
          .stat-grid { grid-template-columns: 1fr !important; }
          .search-input { width: 100%; }
          .header-right { display: none !important; }
        }
        @media (max-width: 480px) {
          .table-row { grid-template-columns: 1fr 80px 40px; padding: 12px 14px; }
          .col-index { display: none; }
          .toolbar { flex-direction: column; align-items: stretch !important; }
          .export-btn { width: 100%; justify-content: center; }
        }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="pulse-dot" />
          <div>
            <div style={{ fontSize: 11, color: '#4FD1C5', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 2 }}>Mulli </div>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>Waitlists</div>
          </div>
        </div>
        <div className="header-right" style={{ fontSize: 12, color: '#888' }}>Vancouver · Spring 2026</div>
      </div>

      <div style={{ padding: '28px 24px', maxWidth: 1280, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>

        {/* Error Banner */}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 12, padding: '14px 20px', marginBottom: 24, color: '#f87171', fontSize: 13 }}>
            ⚠ {error}
          </div>
        )}

        {/* Stat Cards */}
        <div className="stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total Signups', value: users.length, sub: 'all time', icon: '◎' },
            { label: 'This Week',     value: thisWeek,     sub: 'last 7 days', icon: '↗' },
            { label: 'Today',         value: today,        sub: new Date().toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }), icon: '⊕' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#a1a1aa', fontWeight: 500, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                  <div style={{ fontSize: 38, fontWeight: 700, color: '#4FD1C5', letterSpacing: '-0.03em', lineHeight: 1 }}>
                    {loading ? <span className="skeleton" style={{ width: 50, height: 36 }} /> : s.value}
                  </div>
                  <div style={{ fontSize: 11, color: '#71717a', marginTop: 6 }}>{s.sub}</div>
                </div>
                <div style={{ fontSize: 20, color: '#1e3a38', fontWeight: 700 }}>{s.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Table Container */}
        <div style={{ background: 'rgba(15, 23, 42, 0.4)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 24, overflow: 'hidden', backdropFilter: 'blur(20px)' }}>

          {/* Toolbar */}
          <div className="toolbar" style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#444', pointerEvents: 'none' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
              <input className="search-input" placeholder="Search emails…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>

            {/* <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: '#71717a' }}>{filtered.length} {filtered.length === 1 ? 'user' : 'users'}</span>
              <button className="export-btn" onClick={exportCSV}>↓ Export CSV</button>
            </div> */}
          </div>

          {/* Table Header */}
          <div className="table-row" style={{ background: 'rgba(0, 0, 0, 0.1)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontWeight: 600 }}>
            {['#', 'Email', 'Requested At', 'When', ''].map((h, i) => {
              const colClass = h === '#' ? 'col-index' : h === 'Requested At' ? 'col-date' : '';
              return (
                <div key={i} style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.07em' }}
                  className={colClass}>
                  {h}
                </div>
              );
            })}
          </div>

          {/* Rows */}
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="table-row">
                <span className="skeleton" style={{ height: 14, width: 24 }} />
                <span className="skeleton" style={{ height: 14, width: '65%' }} />
                <span className="skeleton col-date" style={{ height: 14, width: 120 }} />
                <span className="skeleton" style={{ height: 14, width: 60 }} />
                <span />
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div style={{ padding: '56px 20px', textAlign: 'center', color: '#71717a' }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>⛳</div>
              <div style={{ fontSize: 14 }}>No users found</div>
            </div>
          ) : (
            filtered.map((user, i) => {
              const colorHue = user.email.charCodeAt(0) * 37 % 360;
              return (
                <div key={user._id} className="table-row">
                  {/* Index */}
                  <div className="col-index" style={{ fontSize: 12, color: '#666', fontWeight: 600 }}>
                    {sortBy === 'newest' ? filtered.length - i : i + 1}
                  </div>

                  {/* Email */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                      background: `hsl(${colorHue}, 35%, 14%)`,
                      border: `1px solid hsl(${colorHue}, 30%, 22%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700,
                      color: `hsl(${colorHue}, 60%, 65%)`,
                    }}>
                      {user.email[0].toUpperCase()}
                    </div>
                    <span style={{ fontSize: 13, color: '#ccc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.email}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="col-date">
                    <div style={{ fontSize: 12, color: '#999', fontWeight: 500 }}>{formatDate(user.createdAt)}</div>
                    <div style={{ fontSize: 11, color: '#555', marginTop: 2 }}>{formatTime(user.createdAt)}</div>
                  </div>

                  {/* Time ago */}
                  <div><span className="badge">{timeAgo(user.createdAt)}</span></div>

                  {/* Copy */}
                  <button className="copy-btn" onClick={() => copyEmail(user.email)} title="Copy email">
                    {copied === user.email
                      ? <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#4FD1C5" strokeWidth={2.5}><polyline points="20 6 9 17 4 12" /></svg>
                      : <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                    }
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 11, color: '#555', letterSpacing: '0.06em' }}>
          MULLI TECHNOLOGIES INC · VANCOUVER · 2026
        </div>
      </div>
    </div>
  );
}

export default App;