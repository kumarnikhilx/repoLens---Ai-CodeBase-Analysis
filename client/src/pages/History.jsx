import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';
import Navbar from '../components/Navbar';

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 px-8 text-center">
      <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-2">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>
        </svg>
      </div>
      <h2 className="text-[22.5px] font-bold text-white">No analyses yet</h2>
      <p className="text-[14.5px] text-slate-400">Submit your first GitHub repository to see it here.</p>
      <Link to="/" className="mt-2 px-7 py-3 rounded-full bg-gradient-to-br from-[#509dfc] to-cyan-400 text-black font-extrabold text-[14.5px] transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-lg shadow-blue-500/20">Analyze a Repo →</Link>
    </div>
  );
}

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    apiClient.getAnalysisHistory()
      .then(res => setHistory(res.data || []))
      .catch(err => setError(err.message || 'Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this analysis? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await apiClient.deleteAnalysis(id);
      setHistory(prev => prev.filter(item => item._id !== id));
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <header className="pt-16 border-b border-white/10 bg-gradient-to-b from-[#0a1628]/95 to-transparent">
        <div className="max-w-[1100px] mx-auto px-8 py-7 flex flex-col gap-1.5">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-400 hover:text-[#509dfc] transition-colors w-fit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            Back to home
          </Link>
          <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-tight text-white">Analysis History</h1>
          {history.length > 0 && (
            <p className="text-[14px] text-slate-400 font-medium">{history.length} saved {history.length === 1 ? 'analysis' : 'analyses'}</p>
          )}
        </div>
      </header>

      <main className="max-w-[1100px] mx-auto p-5 sm:p-10">
        {loading && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5">
            {[1,2,3].map(i => <div key={i} className="h-[200px] rounded-2xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:200%_100%] animate-shimmer" />)}
          </div>
        )}

        {!loading && error && (
          <div className="flex items-center gap-2.5 p-4 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-500 text-[14.5px] font-medium animate-fade-slide-up">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {!loading && !error && history.length === 0 && <EmptyState />}

        {!loading && !error && history.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5">
            {history.map((item, i) => (
              <div
                key={item._id}
                className={`flex flex-col gap-4 p-6 rounded-2xl bg-white/5 border border-white/10 animate-fade-slide-up transition-all hover:border-[#509dfc]/30 hover:-translate-y-1 shadow-lg hover:shadow-blue-500/10 ${deletingId === item._id ? 'opacity-50 pointer-events-none' : ''}`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* Card header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 border border-white/10 text-slate-400 shrink-0">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                    </span>
                    <div>
                      <p className="text-[12.5px] text-slate-400 font-semibold">{item.owner}</p>
                      <p className="text-[16px] font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-[#509dfc] to-cyan-400">{item.repo}</p>
                    </div>
                  </div>

                  <div className="shrink-0 text-[12px] font-medium text-slate-400 bg-white/5 border border-white/10 px-3 py-1 rounded-full whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>

                {/* Metrics row */}
                {item.metrics && (
                  <div className="flex gap-3 p-3.5 bg-black/40 rounded-xl border border-white/10">
                    {[
                      { label: 'Files',       val: item.metrics.sourceFiles },
                      { label: 'Components',  val: item.metrics.components },
                      { label: 'Routes',      val: item.metrics.routes },
                    ].filter(m => m.val != null).map((m, mi) => (
                      <div key={mi} className="flex flex-col items-center gap-0.5 flex-1">
                        <span className="text-[20px] font-extrabold text-[#509dfc]">{m.val}</span>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{m.label}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2.5 mt-auto pt-2">
                  <Link to={`/analysis/${item._id}`} className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl bg-gradient-to-br from-[#509dfc] to-cyan-400 text-black text-[14px] font-extrabold transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-lg shadow-blue-500/10" id={`view-${item._id}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                    View Report
                  </Link>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-transparent border-[1.5px] border-rose-500/20 text-rose-500 text-[14px] font-extrabold transition-all hover:bg-rose-500/10 hover:border-rose-500/40 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    disabled={deletingId === item._id}
                    id={`delete-${item._id}`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                    {deletingId === item._id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
