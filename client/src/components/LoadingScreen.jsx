const steps = [
  { icon: '🔍', label: 'Fetching repository tree...' },
  { icon: '📁', label: 'Filtering relevant files...' },
  { icon: '📊', label: 'Calculating metrics...' },
  { icon: '🤖', label: 'Running AI analysis...' },
  { icon: '🔐', label: 'Auditing security...' },
  { icon: '✨', label: 'Building insights...' },
];

export default function LoadingScreen({ message }) {
  return (
    <div className="fixed inset-0 bg-bg flex items-center justify-center z-[200] overflow-hidden">
      <div className="absolute top-[15%] left-[10%] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(45,126,255,0.12)_0%,transparent_70%)] animate-float-orb pointer-events-none" />
      <div className="absolute bottom-[10%] right-[8%] w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(0,212,255,0.10)_0%,transparent_70%)] animate-float-orb pointer-events-none" style={{ animationDirection: 'reverse', animationDuration: '9s' }} />

      <div className="relative flex flex-col items-center gap-6 max-w-[480px] w-full p-8 animate-fade-in backdrop-blur-md">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#509dfc] animate-[spin360_1.2s_linear_infinite]" />
          <div className="absolute inset-[10px] rounded-full border-2 border-transparent border-r-cyan-400 animate-[spin360_1.8s_linear_infinite_reverse]" />
          <div className="absolute inset-[20px] rounded-full border-2 border-transparent border-b-purple-500 animate-[spin360_2.4s_linear_infinite]" />
          <span className="text-2xl z-10">🔭</span>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <h2 className="text-[26px] font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-[#509dfc] to-cyan-400">Analyzing Repository</h2>
          <p className="text-[14.5px] text-slate-400 text-center">{message || 'Powered by Gemini AI — this takes 20–45s'}</p>
        </div>

        <div className="flex flex-col gap-2 w-full">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 opacity-0 animate-[fadeSlideUp_0.5s_ease_forwards]" style={{ animationDelay: `${i * 0.8}s` }}>
              <span className="text-[16px]">{s.icon}</span>
              <span className="text-[13.5px] text-slate-300 font-medium">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="w-full h-[3px] rounded-full bg-white/5 overflow-hidden mt-2">
          <div className="h-full w-[40%] rounded-full bg-gradient-to-r from-transparent via-[#509dfc] to-transparent bg-[length:200%_100%] animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
