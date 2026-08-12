import { Link } from 'react-router-dom';

export default function ErrorScreen({ message, backTo = '/', backLabel = 'Go Back' }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-8 bg-bg">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(255,77,109,0.07)_0%,transparent_70%)] pointer-events-none" />
      <div className="relative flex flex-col items-center gap-4 p-12 rounded-2xl bg-white/5 border border-rose-500/20 max-w-[440px] w-full text-center animate-fade-slide-up backdrop-blur-xl">
        <div className="flex items-center justify-center w-[72px] h-[72px] rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/25 mb-2">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <h2 className="text-2xl font-extrabold text-rose-500">Analysis Failed</h2>
        <p className="text-[15px] text-slate-400 leading-relaxed">{message || 'Something went wrong. Please try again.'}</p>
        <Link to={backTo} className="inline-block mt-2 px-7 py-3 rounded-full bg-gradient-to-br from-[#509dfc] to-cyan-400 text-black font-extrabold text-[14.5px] transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-lg shadow-blue-500/20">
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
