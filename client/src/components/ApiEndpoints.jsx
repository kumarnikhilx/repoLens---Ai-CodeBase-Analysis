import React, { useState, useMemo } from 'react';

// ─── Method badge colors ───────────────────────────────────────
const METHOD_COLORS = {
  GET:     { bg: 'rgba(0,229,160,0.12)',  text: '#00e5a0', border: 'rgba(0,229,160,0.3)' },
  POST:    { bg: 'rgba(45,126,255,0.12)', text: '#60a5fa', border: 'rgba(45,126,255,0.3)' },
  PUT:     { bg: 'rgba(251,191,36,0.12)', text: '#fbbf24', border: 'rgba(251,191,36,0.3)' },
  PATCH:   { bg: 'rgba(124,58,237,0.12)', text: '#a78bfa', border: 'rgba(124,58,237,0.3)' },
  DELETE:  { bg: 'rgba(255,77,109,0.12)', text: '#ff4d6d', border: 'rgba(255,77,109,0.3)' },
  OPTIONS: { bg: 'rgba(0,212,255,0.10)',  text: '#22d3ee', border: 'rgba(0,212,255,0.3)' },
  HEAD:    { bg: 'rgba(100,116,139,0.12)',text: '#94a3b8', border: 'rgba(100,116,139,0.3)' },
};

const ACCESS_COLORS = {
  Public:  { bg: 'rgba(0,229,160,0.1)',  text: '#00e5a0', border: 'rgba(0,229,160,0.25)' },
  User:    { bg: 'rgba(45,126,255,0.1)', text: '#60a5fa', border: 'rgba(45,126,255,0.25)' },
  Admin:   { bg: 'rgba(255,77,109,0.1)', text: '#ff4d6d', border: 'rgba(255,77,109,0.25)' },
  System:  { bg: 'rgba(124,58,237,0.1)', text: '#a78bfa', border: 'rgba(124,58,237,0.25)' },
  Unknown: { bg: 'rgba(100,116,139,0.1)',text: '#94a3b8', border: 'rgba(100,116,139,0.25)' },
};

function MethodBadge({ method }) {
  const c = METHOD_COLORS[method] || { bg: 'rgba(255,255,255,0.05)', text: '#e5e7eb', border: 'rgba(255,255,255,0.1)' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      padding: '0.2rem 0.55rem',
      borderRadius: '6px',
      fontSize: '0.7rem', fontWeight: '800', fontFamily: 'monospace', letterSpacing: '0.06em',
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      minWidth: '58px', textAlign: 'center', whiteSpace: 'nowrap',
    }}>
      {method}
    </span>
  );
}

function AccessBadge({ access }) {
  const c = ACCESS_COLORS[access] || ACCESS_COLORS.Unknown;
  return (
    <span style={{
      display: 'inline-block',
      padding: '0.18rem 0.55rem',
      borderRadius: '999px',
      fontSize: '0.7rem', fontWeight: '600',
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      whiteSpace: 'nowrap',
    }}>
      {access || 'Unknown'}
    </span>
  );
}

const cardStyle = {
  background: 'var(--glass)',
  border: '1px solid var(--glass-border)',
  borderRadius: 'var(--radius-lg)',
  padding: '1.75rem',
};

const inputStyle = {
  padding: '0.5rem 0.85rem',
  borderRadius: 'var(--radius-md)',
  border: '1.5px solid var(--glass-border)',
  background: 'rgba(5,13,26,0.6)',
  color: 'var(--text-1)',
  flex: '1',
  minWidth: '180px',
  fontSize: '0.875rem',
  fontFamily: 'inherit',
  outline: 'none',
  transition: 'border-color 0.22s ease',
};

const filterBtnBase = {
  padding: '0.32rem 0.65rem',
  borderRadius: '6px',
  border: '1px solid',
  cursor: 'pointer',
  fontSize: '0.72rem',
  fontWeight: '700',
  fontFamily: 'monospace',
  transition: 'all 0.18s ease',
};

export default React.memo(function ApiEndpoints({ groups, totalDetected }) {
  const [searchTerm, setSearchTerm]   = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [accessFilter, setAccessFilter] = useState('ALL');
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const allMethods = ['ALL', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  const allAccess  = ['ALL', 'Public', 'User', 'Admin', 'System', 'Unknown'];

  const toggleGroup = (title) =>
    setCollapsedGroups(prev => ({ ...prev, [title]: !prev[title] }));

  const filteredGroups = useMemo(() => {
    if (!groups?.length) return [];
    return groups
      .map(group => ({
        ...group,
        endpoints: (group.endpoints || []).filter(ep => {
          const matchMethod = methodFilter === 'ALL' || ep.method === methodFilter;
          const matchAccess = accessFilter === 'ALL' || ep.access === accessFilter;
          const matchSearch = !searchTerm ||
            ep.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (ep.description && ep.description.toLowerCase().includes(searchTerm.toLowerCase()));
          return matchMethod && matchAccess && matchSearch;
        }),
      }))
      .filter(g => g.endpoints.length > 0);
  }, [groups, methodFilter, accessFilter, searchTerm]);

  const filteredTotal = filteredGroups.reduce((s, g) => s + g.endpoints.length, 0);
  const isFiltering   = searchTerm || methodFilter !== 'ALL' || accessFilter !== 'ALL';

  return (
    <div style={cardStyle}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
          <span>📡</span>
          API Endpoints
          <span style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--primary)', marginLeft: '0.25rem' }}>
            ({isFiltering ? `${filteredTotal} of ` : ''}{totalDetected || 0} detected)
          </span>
        </h2>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search paths or descriptions…"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={inputStyle}
          onFocus={e => (e.target.style.borderColor = 'var(--primary)')}
          onBlur={e  => (e.target.style.borderColor = 'var(--glass-border)')}
        />

        {/* Method filter */}
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {allMethods.map(m => {
            const active = methodFilter === m;
            const mc = METHOD_COLORS[m];
            return (
              <button key={m} onClick={() => setMethodFilter(m)} style={{
                ...filterBtnBase,
                borderColor: active ? (mc ? mc.border : 'var(--primary)') : 'var(--glass-border)',
                background: active ? (mc ? mc.bg : 'var(--primary-dim)') : 'transparent',
                color: active ? (mc ? mc.text : 'var(--primary)') : 'var(--text-3)',
              }}>
                {m}
              </button>
            );
          })}
        </div>

        {/* Access filter */}
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {allAccess.map(a => {
            const active = accessFilter === a;
            const ac = ACCESS_COLORS[a];
            return (
              <button key={a} onClick={() => setAccessFilter(a)} style={{
                ...filterBtnBase,
                fontFamily: 'inherit',
                fontWeight: '600',
                fontSize: '0.72rem',
                borderColor: active ? (ac ? ac.border : 'var(--primary)') : 'var(--glass-border)',
                background: active ? (ac ? ac.bg : 'var(--primary-dim)') : 'transparent',
                color: active ? (ac ? ac.text : 'var(--primary)') : 'var(--text-3)',
              }}>
                {a}
              </button>
            );
          })}
        </div>
      </div>

      {/* Groups */}
      {filteredGroups.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '2.5rem', fontSize: '0.9rem' }}>
          No endpoints match your filters.
        </p>
      ) : (
        filteredGroups.map((group, gIdx) => (
          <div key={gIdx} style={{ marginBottom: '1.5rem' }}>
            {/* Group toggle */}
            <button onClick={() => toggleGroup(group.title)} style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.65rem 1rem',
              background: 'rgba(45,126,255,0.06)',
              border: '1px solid rgba(45,126,255,0.15)',
              borderRadius: '8px',
              color: 'var(--primary)',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '0.5rem',
              textAlign: 'left',
              fontFamily: 'inherit',
              transition: 'background 0.18s ease',
            }}>
              <span>{gIdx + 1}. {group.title}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                {group.endpoints.length} endpoint{group.endpoints.length !== 1 ? 's' : ''} {collapsedGroups[group.title] ? '▶' : '▼'}
              </span>
            </button>

            {!collapsedGroups[group.title] && (
              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(5,13,26,0.3)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      {['Method', 'Endpoint', 'Access', 'Description'].map(h => (
                        <th key={h} style={{
                          padding: '0.6rem 0.85rem',
                          textAlign: 'left',
                          color: 'var(--text-3)',
                          fontWeight: '700',
                          fontSize: '0.7rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.07em',
                          whiteSpace: 'nowrap',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {group.endpoints.map((ep, epIdx) => (
                      <tr
                        key={epIdx}
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ padding: '0.7rem 0.85rem', whiteSpace: 'nowrap' }}>
                          <MethodBadge method={ep.method} />
                        </td>
                        <td style={{ padding: '0.7rem 0.85rem', fontFamily: 'monospace', color: 'var(--accent)', whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                          {ep.path}
                        </td>
                        <td style={{ padding: '0.7rem 0.85rem', whiteSpace: 'nowrap' }}>
                          <AccessBadge access={ep.access} />
                        </td>
                        <td style={{ padding: '0.7rem 0.85rem', color: 'var(--text-2)', lineHeight: '1.5' }}>
                          {ep.description || 'Responsibility not clearly detected from the provided codebase.'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
});
