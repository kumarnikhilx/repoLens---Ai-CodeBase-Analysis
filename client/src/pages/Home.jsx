import Navbar from '../components/Navbar';
import AnalysisForm from '../components/AnalysisForm';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="relative flex flex-col items-center pt-32 pb-16 px-6 md:px-12">
        <div className="relative max-w-5xl w-full flex flex-col items-center gap-8 text-center animate-fade-slide-up z-10">
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight text-text-1">
            Understand any <span className="text-primary">codebase</span><br />
            in minutes.
          </h1>

          <p className="text-lg md:text-xl text-text-2 max-w-3xl leading-relaxed mb-4">
            Analyze <span className="text-text-1 font-medium">architecture</span>, <span className="text-text-1 font-medium">APIs</span>, <span className="text-text-1 font-medium">dependencies</span>, <span className="text-text-1 font-medium">security risks</span> and engineering
            opportunities from any GitHub repository instantly.
          </p>

          <div className="w-full flex justify-center mt-4">
            <AnalysisForm />
          </div>

          <div className="flex items-center gap-2 text-sm text-text-3 mt-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>
            </svg>
            Public repositories only for free tier.
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap my-12">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-warning/30 text-warning text-sm font-semibold hover:-translate-y-1 transition-transform">
              <span className="text-lg">⚡</span> Architecture
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-primary/30 text-primary text-sm font-semibold hover:-translate-y-1 transition-transform">
              <span className="text-lg">⬡</span> APIs
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-danger/30 text-danger text-sm font-semibold hover:-translate-y-1 transition-transform">
              <span className="text-lg">🛡</span> Security
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-success/30 text-success text-sm font-semibold hover:-translate-y-1 transition-transform">
              <span className="text-lg">▤</span> Code Quality
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-accent/30 text-accent text-sm font-semibold hover:-translate-y-1 transition-transform">
              <span className="text-lg">✦</span> AI Insights
            </span>
          </div>

          <div className="w-full max-w-5xl bg-bg-deep/80 border border-white/10 rounded-2xl mt-8 flex flex-col md:flex-row overflow-hidden shadow-2xl text-left backdrop-blur-sm">
            <div className="w-full md:w-64 bg-surface-1/50 border-b md:border-b-0 md:border-r border-white/10 py-6 flex flex-row md:flex-col gap-2 overflow-x-auto px-4 md:px-0">
              <div className="flex items-center gap-3 px-6 py-3 text-sm font-semibold bg-white/5 text-primary border-l-2 border-primary cursor-pointer whitespace-nowrap">
                <span className="text-lg">⊞</span> Dashboard
              </div>
              <div className="flex items-center gap-3 px-6 py-3 text-sm font-semibold text-text-2 hover:bg-white/5 hover:text-text-1 cursor-pointer whitespace-nowrap transition-colors">
                <span className="text-lg">⬡</span> Dependencies
              </div>
              <div className="flex items-center gap-3 px-6 py-3 text-sm font-semibold text-text-2 hover:bg-white/5 hover:text-text-1 cursor-pointer whitespace-nowrap transition-colors">
                <span className="text-lg">🛡</span> Vulnerabilities
              </div>
            </div>
            
            <div className="flex-1 p-6 md:p-10 flex flex-col gap-8">
              <div className="flex flex-col gap-3 pb-6 border-b border-white/5">
                <div className="flex items-center gap-4 flex-wrap">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                  <h2 className="text-2xl font-bold text-text-1">facebook / react</h2>
                  <div className="flex items-center gap-2 px-3 py-1 rounded bg-success-dim border border-success/20 text-success text-xs font-bold tracking-widest md:ml-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span> HEALTHY
                  </div>
                </div>
                <div className="text-sm text-text-2 font-medium">Analyzed 2 mins ago • JavaScript, TypeScript</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col gap-6 md:col-span-2">
                  <div className="text-sm font-bold text-text-1 uppercase tracking-wider">◷ Composition</div>
                  <div className="flex items-end gap-3 h-32 px-2">
                    <div className="flex-1 rounded-t-md bg-primary opacity-90 transition-all hover:opacity-100" style={{ height: '80%' }}></div>
                    <div className="flex-1 rounded-t-md bg-warning opacity-90 transition-all hover:opacity-100" style={{ height: '50%' }}></div>
                    <div className="flex-1 rounded-t-md bg-danger opacity-90 transition-all hover:opacity-100" style={{ height: '20%' }}></div>
                  </div>
                </div>
                
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col gap-4 md:col-span-3">
                  <div className="text-sm font-bold text-text-1 uppercase tracking-wider">🤖 AI Summary</div>
                  <div className="font-mono text-[13px] leading-loose bg-black/40 p-5 rounded-lg border border-white/5 text-text-1 overflow-x-auto shadow-inner">
                    <span className="text-primary">const</span> repo <span className="text-purple">=</span> <span className="text-success">analyze</span>(<span className="text-warning">'react'</span>);<br/>
                    <span className="text-text-3">{'// High architectural complexity detected in reconciler.'}</span><br/>
                    <span className="text-text-3">{'// 3 minor dependency updates available.'}</span><br/>
                    <span className="text-text-3">{'// No critical CVEs found.'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
