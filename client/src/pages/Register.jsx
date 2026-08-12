import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 relative overflow-hidden bg-bg">
      <div className="absolute top-[-120px] left-[-120px] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(45,126,255,0.1)_0%,transparent_70%)] pointer-events-none animate-float-orb"></div>
      <div className="absolute bottom-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(0,212,255,0.08)_0%,transparent_70%)] pointer-events-none animate-float-orb" style={{ animationDirection: 'reverse', animationDuration: '11s' }}></div>

      <div className="relative w-full max-w-[420px] p-10 rounded-2xl bg-[#0a1628]/85 border border-white/10 backdrop-blur-xl animate-fade-slide-up z-10 shadow-2xl">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#509dfc] to-cyan-400 text-black shadow-lg shadow-blue-500/20">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/>
            </svg>
          </span>
          <span className="text-2xl font-extrabold text-white tracking-tight">Repo<span className="text-cyan-400">Lens</span></span>
        </Link>

        <h1 className="text-[28px] font-extrabold tracking-tight text-center text-white mb-2">Create account</h1>
        <p className="text-center text-[15px] text-slate-400 mb-8 font-medium">Save and revisit all your repository analyses.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-2">
            <label className="text-[12px] font-extrabold text-slate-500 tracking-widest uppercase" htmlFor="reg-email">Email</label>
            <div className="flex items-center rounded-xl bg-black/40 border-[1.5px] border-white/10 px-4 transition-all focus-within:border-[#509dfc] focus-within:shadow-[0_0_0_3px_rgba(80,157,252,0.15)] hover:border-white/20">
              <span className="text-slate-500 flex items-center mr-3 shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                </svg>
              </span>
              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="flex-1 py-3.5 border-none outline-none bg-transparent text-white text-[15px] font-medium min-w-0 placeholder:text-slate-600"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[12px] font-extrabold text-slate-500 tracking-widest uppercase" htmlFor="reg-password">Password</label>
            <div className="flex items-center rounded-xl bg-black/40 border-[1.5px] border-white/10 px-4 transition-all focus-within:border-[#509dfc] focus-within:shadow-[0_0_0_3px_rgba(80,157,252,0.15)] hover:border-white/20">
              <span className="text-slate-500 flex items-center mr-3 shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                id="reg-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="flex-1 py-3.5 border-none outline-none bg-transparent text-white text-[15px] font-medium min-w-0 placeholder:text-slate-600"
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-500 text-[14px] font-medium animate-fade-slide-up" role="alert">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <button id="register-submit" type="submit" disabled={loading} className="px-6 py-4 rounded-xl bg-[#509dfc] border-none text-black font-extrabold text-[15px] cursor-pointer mt-4 relative overflow-hidden transition-all hover:bg-blue-400 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 shadow-lg shadow-blue-500/25">
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p className="text-center text-[14px] text-slate-400 mt-8 font-medium">
          Already have an account?<Link to="/login" className="text-[#509dfc] underline decoration-blue-500/40 ml-1.5 hover:text-blue-300 transition-colors font-bold">Log in</Link>
        </p>
      </div>
    </div>
  );
}
