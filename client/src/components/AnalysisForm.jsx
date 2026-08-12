import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';

export default function AnalysisForm() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(0); // 0 to 4
  const navigate = useNavigate();

  const [renderLoading, setRenderLoading] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Mock progress simulation
  useEffect(() => {
    if (loading) {
      setRenderLoading(true);
      setIsFadingOut(false);
      setStep(0);
      const intervals = [2000, 4000, 6000, 8000]; // simulate steps
      const timers = intervals.map((time, idx) => 
        setTimeout(() => setStep(idx + 1), time)
      );
      return () => timers.forEach(clearTimeout);
    } else {
      if (renderLoading) {
        setIsFadingOut(true);
        const timer = setTimeout(() => {
          setRenderLoading(false);
          setIsFadingOut(false);
        }, 300); // match animation duration
        return () => clearTimeout(timer);
      }
    }
  }, [loading, renderLoading]);

  const validateUrl = (input) => {
    try {
      const p = new URL(input);
      return (p.hostname === 'github.com' || p.hostname === 'www.github.com') &&
             p.pathname.split('/').filter(Boolean).length >= 2;
    } catch { return false; }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!url.trim()) { setError('Please enter a GitHub repository URL.'); return; }
    if (!validateUrl(url)) { setError('Please enter a valid public GitHub repository URL (e.g., https://github.com/owner/repo).'); return; }
    setLoading(true);
    try {
      const response = await apiClient.submitUrlForAnalysis(url);
      if (response?.data) {
        if (response.data._id) {
          navigate(`/analysis/${response.data._id}`);
        } else {
          navigate('/analysis/result', { state: { analysis: response.data } });
        }
      }
    } catch (err) {
      setError(err.message || 'An error occurred during analysis.');
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setLoading(false);
    // In a real app we would abort the fetch
  };

  return (
    <div className="w-full max-w-[700px]">
      <form onSubmit={handleSubmit} className="flex flex-col" noValidate>
        <div className="flex flex-col sm:flex-row sm:items-center rounded-xl bg-white/5 border border-white/10 sm:pl-5 p-2 gap-3 sm:gap-0 transition-colors focus-within:border-blue-400 hover:border-white/20">
          <span className="hidden sm:block text-slate-500 font-mono font-bold mr-4 text-lg">
            &lt; &gt;
          </span>
          <input
            id="repo-url-input"
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://github.com/owner/repo"
            className="flex-1 border-none outline-none bg-transparent text-white text-[16px] p-2 sm:py-3 placeholder:text-slate-500"
            disabled={loading}
            autoComplete="off"
            spellCheck="false"
          />
          <button
            id="analyze-btn"
            type="submit"
            className="w-full sm:w-auto px-6 py-3.5 rounded-lg bg-[#509dfc] text-black font-extrabold text-[15px] cursor-pointer whitespace-nowrap transition-all hover:bg-blue-400 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 shadow-lg shadow-blue-500/20"
            disabled={loading}
          >
            Analyze Repository →
          </button>
        </div>

        {loading && (
          <div className="w-full h-1.5 mt-3 rounded-full bg-white/5 overflow-hidden">
            <div className="w-full h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 bg-[length:200%_100%] animate-shimmer" />
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-500 text-[14.5px] font-medium mt-4 animate-fade-slide-up" role="alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}
      </form>

      {renderLoading && (
        <div className={`w-full max-w-[500px] bg-[#0a0f19]/90 border border-white/10 rounded-2xl p-8 md:p-10 flex flex-col items-center shadow-2xl mt-8 mx-auto backdrop-blur-xl ${isFadingOut ? 'animate-fade-slide-down' : 'animate-fade-slide-up'}`}>
          <h2 className="text-2xl font-extrabold text-white mb-4 tracking-tight">Analyze Repository</h2>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[14px] text-slate-300 font-medium mb-10">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            </svg>
            {url.replace(/^https?:\/\/(www\.)?/, '')}
          </div>

          <div className="flex flex-col w-full px-2 sm:px-6">
            {/* Step 1 */}
            <div className={`flex gap-5 relative transition-opacity duration-300 ${step >= 0 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="flex flex-col items-center">
                {step > 0 ? (
                  <div className="w-[24px] h-[24px] rounded-full bg-blue-400 text-black flex items-center justify-center font-bold text-[12px] z-10 shadow-lg shadow-blue-500/30">✓</div>
                ) : (
                  <div className="w-[24px] h-[24px] rounded-full border-[3px] border-blue-400 flex items-center justify-center bg-transparent z-10 relative after:content-[''] after:w-2 after:h-2 after:rounded-full after:bg-blue-400 after:animate-pulse-glow shadow-lg shadow-blue-500/20"></div>
                )}
                <div className="w-[2px] flex-1 bg-white/10 my-1.5 min-h-[44px]"></div>
              </div>
              <div className="pb-8 flex flex-col gap-1.5">
                <div className="text-[17px] font-bold text-white">Fetching repository</div>
                {step >= 0 && <div className="text-[14px] text-slate-400 font-medium">Cloned 45MB of source code</div>}
              </div>
            </div>

            {/* Step 2 */}
            <div className={`flex gap-5 relative transition-opacity duration-300 ${step >= 1 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="flex flex-col items-center">
                {step > 1 ? (
                  <div className="w-[24px] h-[24px] rounded-full bg-blue-400 text-black flex items-center justify-center font-bold text-[12px] z-10 shadow-lg shadow-blue-500/30">✓</div>
                ) : step === 1 ? (
                  <div className="w-[24px] h-[24px] rounded-full border-[3px] border-blue-400 flex items-center justify-center bg-transparent z-10 relative after:content-[''] after:w-2 after:h-2 after:rounded-full after:bg-blue-400 after:animate-pulse-glow shadow-lg shadow-blue-500/20"></div>
                ) : (
                  <div className="w-[24px] h-[24px] rounded-full border-2 border-white/20 bg-transparent z-10"></div>
                )}
                <div className="w-[2px] flex-1 bg-white/10 my-1.5 min-h-[44px]"></div>
              </div>
              <div className="pb-8 flex flex-col gap-1.5">
                <div className="text-[17px] font-bold text-white">Analyzing structure</div>
                {step >= 1 && <div className="text-[14px] text-slate-400 font-medium">Identified 1,204 files across 48 directories</div>}
              </div>
            </div>

            {/* Step 3 */}
            <div className={`flex gap-5 relative transition-opacity duration-300 ${step >= 2 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="flex flex-col items-center">
                {step > 2 ? (
                  <div className="w-[24px] h-[24px] rounded-full bg-blue-400 text-black flex items-center justify-center font-bold text-[12px] z-10 shadow-lg shadow-blue-500/30">✓</div>
                ) : step === 2 ? (
                  <div className="w-[24px] h-[24px] rounded-full border-[3px] border-blue-400 flex items-center justify-center bg-transparent z-10 relative after:content-[''] after:w-2 after:h-2 after:rounded-full after:bg-blue-400 after:animate-pulse-glow shadow-lg shadow-blue-500/20"></div>
                ) : (
                  <div className="w-[24px] h-[24px] rounded-full border-2 border-white/20 bg-transparent z-10"></div>
                )}
                <div className="w-[2px] flex-1 bg-white/10 my-1.5 min-h-[44px]"></div>
              </div>
              <div className="pb-8 flex flex-col gap-1.5">
                <div className="text-[17px] font-bold text-white">Understanding architecture</div>
                {step >= 2 && (
                  <>
                    <div className="text-[14px] text-slate-400 font-medium">Mapping dependencies and module interactions...</div>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[12px] text-slate-300 font-mono">src/models/</span>
                      <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[12px] text-slate-300 font-mono">src/utils/</span>
                      <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[12px] text-slate-300 font-mono">src/api/</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Step 4 */}
            <div className={`flex gap-5 relative transition-opacity duration-300 ${step >= 3 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="flex flex-col items-center">
                {step > 3 ? (
                  <div className="w-[24px] h-[24px] rounded-full bg-blue-400 text-black flex items-center justify-center font-bold text-[12px] z-10 shadow-lg shadow-blue-500/30">✓</div>
                ) : step === 3 ? (
                  <div className="w-[24px] h-[24px] rounded-full border-[3px] border-blue-400 flex items-center justify-center bg-transparent z-10 relative after:content-[''] after:w-2 after:h-2 after:rounded-full after:bg-blue-400 after:animate-pulse-glow shadow-lg shadow-blue-500/20"></div>
                ) : (
                  <div className="w-[24px] h-[24px] rounded-full border-2 border-white/20 bg-transparent z-10"></div>
                )}
                <div className="w-[2px] flex-1 bg-white/10 my-1.5 min-h-[44px]"></div>
              </div>
              <div className="pb-8 flex flex-col gap-1.5">
                <div className="text-[17px] font-bold text-white">Analyzing APIs</div>
              </div>
            </div>

            {/* Step 5 */}
            <div className={`flex gap-5 relative transition-opacity duration-300 ${step >= 4 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="flex flex-col items-center">
                {step > 4 ? (
                  <div className="w-[24px] h-[24px] rounded-full bg-blue-400 text-black flex items-center justify-center font-bold text-[12px] z-10 shadow-lg shadow-blue-500/30">✓</div>
                ) : step === 4 ? (
                  <div className="w-[24px] h-[24px] rounded-full border-[3px] border-blue-400 flex items-center justify-center bg-transparent z-10 relative after:content-[''] after:w-2 after:h-2 after:rounded-full after:bg-blue-400 after:animate-pulse-glow shadow-lg shadow-blue-500/20"></div>
                ) : (
                  <div className="w-[24px] h-[24px] rounded-full border-2 border-white/20 bg-transparent z-10"></div>
                )}
              </div>
              <div className="pb-8 flex flex-col gap-1.5">
                <div className="text-[17px] font-bold text-white mt-[-2px]">Generating insights</div>
              </div>
            </div>
          </div>

          <div className="w-full flex items-center justify-between mt-6 pt-6 border-t border-white/10">
            <div className="text-[11px] font-extrabold tracking-widest text-slate-500 uppercase">Estimated Time: ~2 MINS</div>
            <button onClick={handleCancel} type="button" className="px-4 py-2 rounded-lg bg-transparent border border-white/10 text-slate-400 text-[13.5px] font-medium hover:bg-white/5 hover:text-white transition-colors">
              ✕ Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
