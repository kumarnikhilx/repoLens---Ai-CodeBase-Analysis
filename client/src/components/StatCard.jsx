export default function StatCard({ value, label, icon, color = 'primary', delay = 0 }) {
  let colorClasses = '';
  switch (color) {
    case 'primary':
      colorClasses = 'border-[#509dfc]/30 text-[#509dfc] hover:shadow-[0_0_24px_rgba(80,157,252,0.2)]';
      break;
    case 'accent':
      colorClasses = 'border-cyan-400/30 text-cyan-400 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]';
      break;
    case 'purple':
      colorClasses = 'border-purple-500/30 text-purple-400 hover:shadow-[0_0_24px_rgba(168,85,247,0.2)]';
      break;
    case 'success':
      colorClasses = 'border-emerald-400/30 text-emerald-400 hover:shadow-[0_0_24px_rgba(52,211,153,0.2)]';
      break;
    case 'warning':
      colorClasses = 'border-amber-400/30 text-amber-400 hover:shadow-[0_0_24px_rgba(251,191,36,0.2)]';
      break;
    default:
      colorClasses = 'border-white/10 text-white';
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-1.5 p-6 rounded-2xl bg-white/5 border border-white/10 text-center animate-fade-slide-up transition-all hover:-translate-y-1 ${colorClasses}`} style={{ animationDelay: `${delay}ms` }}>
      {icon && <div className="text-2xl mb-1 opacity-90">{icon}</div>}
      <span className="text-4xl font-extrabold leading-none tracking-tight">{value ?? 0}</span>
      <span className="text-[13px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
  );
}
