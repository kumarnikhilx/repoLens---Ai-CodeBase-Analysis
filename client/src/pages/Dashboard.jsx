import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';
import MermaidDiagram from '../components/MermaidDiagram';
import ApiEndpoints from '../components/ApiEndpoints';
import Navbar from '../components/Navbar';
import LoadingScreen from '../components/LoadingScreen';
import ErrorScreen from '../components/ErrorScreen';

const TABS = [
  { id: 'overview',  label: 'Project Overview' },
  { id: 'tech',      label: 'Tech Stack' },
  { id: 'arch',      label: 'Architecture Flow' },
  { id: 'api',       label: 'API Endpoints' },
  { id: 'db',        label: 'Database Flow' },
  { id: 'security',  label: 'Security Audit' },
  { id: 'ai',        label: 'AI Insights' },
  { id: 'redflags',  label: 'Red Flags', isDanger: true },
];

function SeverityBadge({ sev }) {
  const map = { Critical: 'bg-rose-500/15 text-rose-500', High: 'bg-rose-500/15 text-rose-500', Medium: 'bg-amber-500/15 text-amber-500', Low: 'bg-emerald-500/15 text-emerald-500', Info: 'bg-blue-500/15 text-blue-400' };
  const colorClass = map[sev] || 'bg-blue-500/15 text-blue-400';
  return <span className={`px-2 py-1 rounded text-xs font-bold ${colorClass}`}>{sev}</span>;
}

function IssueCard({ item }) {
  return (
    <div className="bg-white/5 border border-white/10 p-5 rounded-lg flex flex-col gap-2">
      <div className="flex gap-3 mb-1 items-center flex-wrap">
        <SeverityBadge sev={item.severity} />
        {item.category && <span className="text-[13px] text-slate-400 font-medium uppercase tracking-wider">{item.category}</span>}
        {item.file && <code className="text-xs bg-black/40 px-2 py-1 rounded border border-white/5 font-mono text-blue-300">{item.file}</code>}
      </div>
      <p className="text-[15px] text-slate-200 leading-relaxed font-medium">{item.issue}</p>
      {item.impact && <p className="text-sm text-amber-400/90 mt-1">⚠ {item.impact}</p>}
      {item.fix && <p className="text-sm text-emerald-400/90">✓ {item.fix}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { id } = useParams();
  const location = useLocation();
  const [analysis, setAnalysis] = useState(location.state?.analysis || null);
  const [loading, setLoading] = useState(!analysis);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
  // If we have an ID in the URL but no data, fetch it from the server
    if (id && !location.state?.analysis) {
      apiClient.getAnalysisById(id)
        .then(res => setAnalysis(res.data))
        .catch(err => setError(err.message || 'Failed to load analysis'))
        .finally(() => setLoading(false));
    }
  }, [id, location.state]);

  if (loading) return <LoadingScreen message="Loading your analysis…" />;
  if (error)   return <ErrorScreen message={error} backTo="/" backLabel="← Analyze another repo" />;
  if (!analysis) return null;

  const { owner, repo, metrics, aiInsights } = analysis;

  // --- This section shows the project overview ---
  const renderOverview = () => (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Top Stat Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-5 flex flex-col items-center justify-center gap-2 shadow-lg">
          <span className="text-2xl text-blue-400 mb-1">📄</span>
          <span className="text-4xl font-extrabold text-blue-400 tracking-tight">{metrics?.sourceFiles || 0}</span>
          <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase">Source Files</span>
        </div>
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-5 flex flex-col items-center justify-center gap-2 shadow-lg">
          <span className="text-2xl text-emerald-400 mb-1">🧩</span>
          <span className="text-4xl font-extrabold text-emerald-400 tracking-tight">{metrics?.components || 0}</span>
          <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase">Components</span>
        </div>
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-5 flex flex-col items-center justify-center gap-2 shadow-lg">
          <span className="text-2xl text-amber-400 mb-1">🛣</span>
          <span className="text-4xl font-extrabold text-amber-400 tracking-tight">{metrics?.routes || 0}</span>
          <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase">Endpoints</span>
        </div>
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-5 flex flex-col items-center justify-center gap-2 shadow-lg">
          <span className="text-2xl text-rose-400 mb-1">{'{ }'}</span>
          <span className="text-4xl font-extrabold text-rose-400 tracking-tight">{metrics?.models || 0}</span>
          <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase">Schemas</span>
        </div>
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-5 flex flex-col items-center justify-center gap-2 shadow-lg">
          <span className="text-2xl text-blue-400 mb-1">🎮</span>
          <span className="text-4xl font-extrabold text-blue-400 tracking-tight">{metrics?.controllers || 0}</span>
          <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase">Controllers</span>
        </div>
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-5 flex flex-col items-center justify-center gap-2 shadow-lg">
          <span className="text-2xl text-emerald-400 mb-1">🧪</span>
          <span className="text-4xl font-extrabold text-emerald-400 tracking-tight">{metrics?.testFiles || 0}</span>
          <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase">Test Files</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Project Details Card */}
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-8 flex items-center gap-3">
            <span className="text-2xl">📄</span> Project Overview
          </h2>
          <div className="flex flex-col border-b border-white/10 pb-6 mb-6 gap-3">
            <div className="flex items-center">
              <div className="w-40 text-xs font-extrabold text-slate-500 tracking-widest flex-shrink-0">NAME</div>
              <div className="text-[15px] text-blue-300 font-bold">{aiInsights?.project?.name || 'N/A'}</div>
            </div>
            <div className="flex items-center">
              <div className="w-40 text-xs font-extrabold text-slate-500 tracking-widest flex-shrink-0">TYPE</div>
              <div className="text-[15px] text-blue-300 font-bold">{aiInsights?.project?.type || 'N/A'}</div>
            </div>
            <div className="flex items-center">
              <div className="w-40 text-xs font-extrabold text-slate-500 tracking-widest flex-shrink-0">COMPLEXITY</div>
              <div className="text-[15px] text-blue-300 font-bold">{aiInsights?.project?.complexity || 'N/A'}</div>
            </div>
            <div className="flex items-center">
              <div className="w-40 text-xs font-extrabold text-slate-500 tracking-widest flex-shrink-0">MATURITY</div>
              <div className="text-[15px] text-blue-300 font-bold">{aiInsights?.project?.maturity || 'N/A'}</div>
            </div>
          </div>
          {aiInsights?.project?.purpose && (
            <p className="text-[15px] text-slate-300 leading-relaxed font-medium">{aiInsights.project.purpose}</p>
          )}
        </div>

        {/* Code Quality Card */}
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3">
            <span className="text-2xl">📊</span> Code Quality
          </h2>
          <div className="relative flex justify-center items-center my-10 h-32">
            <div className="bg-[#1e2633] w-28 h-28 rounded-2xl flex flex-col justify-center items-center z-10 shadow-2xl shadow-black/80 border border-white/5">
              <span className="text-4xl font-extrabold text-blue-400 leading-none">{aiInsights?.codeQuality?.score ?? '—'}</span>
              <span className="text-xs text-slate-500 mt-1.5 font-bold">/100</span>
            </div>
            <div className="absolute w-32 h-32 border-b-[14px] border-r-[14px] border-blue-400/40 rounded-br-lg rotate-45 z-0 mb-8 blur-[1px]"></div>
          </div>
          <p className="text-[15px] text-slate-300 leading-relaxed font-medium text-left">
            {aiInsights?.codeQuality?.summary || 'No code quality summary available.'}
          </p>
        </div>
      </div>
    </div>
  );

  // --- This section shows the technologies used ---
  const renderTechAPI = () => {
    const stack = Array.isArray(aiInsights?.techStack) ? aiInsights.techStack : [];
    const CATEGORY_COLORS = {
      Frontend:  { bg: 'bg-blue-500/10',    border: 'border-blue-500/30',    text: 'text-blue-400' },
      Backend:   { bg: 'bg-cyan-500/10',    border: 'border-cyan-500/30',    text: 'text-cyan-400' },
      Database:  { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' },
      DevOps:    { bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   text: 'text-amber-400' },
      Security:  { bg: 'bg-rose-500/10',    border: 'border-rose-500/30',    text: 'text-rose-400' },
      Library:   { bg: 'bg-purple-500/10',  border: 'border-purple-500/30',  text: 'text-purple-400' },
    };
    const getColors = (cat) => CATEGORY_COLORS[cat] || { bg: 'bg-white/5', border: 'border-white/10', text: 'text-slate-400' };

    return (
      <div className="flex flex-col gap-8 animate-fade-in">
        {stack.length > 0 && (
          <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-white mb-8 flex items-center gap-3"><span className="text-2xl">⚙</span> Tech Stack</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {stack.map((item, i) => {
                const colors = getColors(item.category);
                return (
                  <div key={i} className={`p-5 rounded-xl border ${colors.bg} ${colors.border} flex flex-col gap-3 transition-transform hover:-translate-y-1`}>
                    <div className="flex justify-between items-start gap-2">
                      <span className={`text-lg font-extrabold ${colors.text}`}>{item.name}</span>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded bg-black/30 border ${colors.border} ${colors.text} uppercase tracking-wider`}>{item.category}</span>
                    </div>
                    <p className="text-[14.5px] text-slate-300 leading-relaxed">{item.purpose}</p>
                    {item.evidence?.length > 0 && (
                      <p className="text-xs text-slate-400/80 font-mono mt-auto pt-3 border-t border-white/10">📎 {item.evidence.join(' · ')}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // --- This section shows how the project is structured ---
  const renderArchitecture = () => (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
        <h2 className="text-xl font-extrabold text-white mb-4 flex items-center gap-3">
          <span className="text-2xl">⬡</span> Architecture Type: <span className="text-blue-400">{aiInsights?.architecture?.type}</span>
        </h2>
        <p className="text-[15px] text-slate-300 leading-relaxed font-medium">{aiInsights?.architecture?.description}</p>
      </div>

      {aiInsights?.architecture?.architectureDiagram && (
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl">🗺</span> Architecture Diagram</h2>
          <div className="bg-white/5 p-4 rounded-lg border border-white/10 overflow-hidden">
             <MermaidDiagram chart={aiInsights.architecture.architectureDiagram} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {aiInsights?.architecture?.requestFlow?.length > 0 && (
          <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl text-blue-400">→</span> Request Flow</h2>
            <ol className="flex flex-col gap-4">
              {aiInsights.architecture.requestFlow.map((step, i) => (
                <li key={i} className="flex gap-4 items-start text-[15px] text-slate-300 font-medium">
                  <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 text-xs font-bold">{i + 1}</span>
                  <span className="mt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {aiInsights?.architecture?.responseFlow?.length > 0 && (
          <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl text-emerald-400">←</span> Response Flow</h2>
            <ol className="flex flex-col gap-4">
              {aiInsights.architecture.responseFlow.map((step, i) => (
                <li key={i} className="flex gap-4 items-start text-[15px] text-slate-300 font-medium">
                  <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold">{i + 1}</span>
                  <span className="mt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {aiInsights?.codebaseStructure?.length > 0 && (
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl">📁</span> Codebase Structure</h2>
          <div className="overflow-x-auto rounded-lg border border-white/10">
            <table className="w-full border-collapse bg-black/20">
              <thead className="bg-black/40">
                <tr>
                  <th className="text-left p-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10">Path</th>
                  <th className="text-left p-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10">Responsibility</th>
                </tr>
              </thead>
              <tbody>
                {aiInsights.codebaseStructure.map((item, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors border-b border-white/5 last:border-0">
                    <td className="p-4 align-top"><code className="text-[13px] bg-blue-500/10 text-blue-300 px-2 py-1 rounded font-mono whitespace-nowrap">{item.path}</code></td>
                    <td className="p-4 text-[14.5px] text-slate-300 font-medium">{item.responsibility}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aiInsights?.scalability && (
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-4 flex items-center gap-3"><span className="text-2xl">📈</span> Scalability</h2>
          <p className="text-[15px] text-slate-300 leading-relaxed font-medium mb-8">{aiInsights.scalability.assessment}</p>
          
          {aiInsights.scalability.bottlenecks?.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-3">Potential Bottlenecks</p>
              <ul className="flex flex-col gap-2 pl-4">
                {aiInsights.scalability.bottlenecks.map((b, i) => <li key={i} className="text-[14.5px] text-slate-300 font-medium list-disc marker:text-rose-500/50">{b}</li>)}
              </ul>
            </div>
          )}
          {aiInsights.scalability.recommendations?.length > 0 && (
            <div>
              <p className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-3">Recommendations</p>
              <ul className="flex flex-col gap-2 pl-4">
                {aiInsights.scalability.recommendations.map((r, i) => <li key={i} className="text-[14.5px] text-slate-300 font-medium list-disc marker:text-emerald-500/50">{r}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // --- This section shows the API endpoints ---
  const renderAPI = () => (
    <div className="flex flex-col gap-8 animate-fade-in">
      <ApiEndpoints groups={aiInsights?.api?.groups} totalDetected={aiInsights?.api?.totalDetected} />
    </div>
  );

  // --- This section shows how the database works ---
  const renderDB = () => {
    if (!aiInsights?.database || !aiInsights.database.technology || aiInsights.database.technology.toLowerCase() === 'none') {
      return (
        <div className="flex flex-col gap-8 animate-fade-in">
          <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl">🗄</span> Database Flow</h2>
            <div className="bg-white/5 p-5 rounded-lg border border-white/10 flex flex-col gap-2">
               <div className="font-extrabold text-white text-[15px]">No database detected</div>
               <div className="text-[14.5px] text-slate-300 font-medium">
                 No database implementation was detected in the analyzed repository.
               </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-8 animate-fade-in">
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl">🗄</span> Database: <span className="text-emerald-400">{aiInsights.database.technology}</span></h2>
          {aiInsights.database.models?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {aiInsights.database.models.map((m, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold">{m}</span>
              ))}
            </div>
          )}
          {aiInsights.database.relationships?.length > 0 && (
            <ul className="flex flex-col gap-2 pl-4 mb-8">
              {aiInsights.database.relationships.map((r, i) => <li key={i} className="text-[14.5px] text-slate-300 font-medium list-disc marker:text-emerald-500/50">{r}</li>)}
            </ul>
          )}
          
          {aiInsights.database.erDiagram ? (
            <div className="bg-white/5 p-4 rounded-lg border border-white/10 overflow-hidden mt-4">
              <MermaidDiagram chart={aiInsights.database.erDiagram} />
            </div>
          ) : (
            <div className="bg-white/5 p-5 rounded-lg border border-white/10 flex flex-col gap-2 mt-4">
               <div className="font-extrabold text-white text-[15px] flex items-center gap-2">
                 <span className="text-blue-400">ⓘ</span> Not enough data available
               </div>
               <div className="text-[14.5px] text-slate-300 font-medium">
                 There is not enough information in this repository to generate a reliable database flow.
               </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- This section shows any security issues ---
  const renderSecurity = () => (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
        <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl">🔐</span> Security Posture</h2>
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 mb-6">
          {aiInsights?.security?.authentication && (
            <div className="flex gap-4 items-start">
              <div className="w-32 text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Authentication</div>
              <div className="text-[15px] text-slate-300 font-medium flex-1">{aiInsights.security.authentication}</div>
            </div>
          )}
          {aiInsights?.security?.authorization && (
            <div className="flex gap-4 items-start">
              <div className="w-32 text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Authorization</div>
              <div className="text-[15px] text-slate-300 font-medium flex-1">{aiInsights.security.authorization}</div>
            </div>
          )}
        </div>
        {aiInsights?.security?.strengths?.length > 0 && (
          <div>
            <p className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4">Strengths</p>
            <ul className="flex flex-col gap-3">
              {aiInsights.security.strengths.map((s, i) => (
                <li key={i} className="flex gap-3 items-start text-[15px] text-slate-300 font-medium">
                  <span className="text-emerald-400 font-bold mt-0.5">✓</span>{s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {aiInsights?.security?.issues?.length > 0 && (
        <div className="bg-rose-950/10 border border-rose-500/20 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl text-rose-500">⚠</span> Security Issues</h2>
          <div className="flex flex-col gap-4">
            {aiInsights.security.issues.map((iss, i) => <IssueCard key={i} item={iss} />)}
          </div>
        </div>
      )}
    </div>
  );

  // --- This section shows recommendations from the AI ---
  const renderAI = () => {
    const features = aiInsights?.aiRecommendations || [];
    const future = aiInsights?.futureScope || [];
    const PRIORITY_COLOR = { High: 'bg-rose-500/15 text-rose-400 border-rose-500/30', Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30', Low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };
    const DIFF_COLOR     = { High: 'bg-rose-500/15 text-rose-400 border-rose-500/30', Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30', Low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };

    return (
      <div className="flex flex-col gap-12 animate-fade-in">
        {features.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold text-white mb-8 tracking-tight">🤖 AI Feature Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((f, i) => (
                <div key={i} className="bg-[#151b23] border border-white/5 p-8 rounded-xl shadow-lg flex flex-col gap-5 hover:border-blue-500/30 transition-colors">
                  <div className="flex gap-2 flex-wrap mb-2">
                    <span className={`px-2.5 py-1 rounded text-[11px] font-bold tracking-widest uppercase border ${PRIORITY_COLOR[f.priority] || 'bg-blue-500/15 text-blue-400 border-blue-500/30'}`}>{f.priority} Priority</span>
                    <span className={`px-2.5 py-1 rounded text-[11px] font-bold tracking-widest uppercase border ${DIFF_COLOR[f.difficulty] || 'bg-blue-500/15 text-blue-400 border-blue-500/30'}`}>{f.difficulty} Difficulty</span>
                  </div>
                  <h3 className="text-xl font-bold text-white leading-tight">{f.title}</h3>
                  <p className="text-[15px] text-slate-300 leading-relaxed font-medium pb-5 border-b border-white/10">{f.idea}</p>

                  <div className="flex flex-col gap-1.5 mt-2">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Why it fits</p>
                    <p className="text-sm text-slate-300 font-medium">{f.whyItFitsThisProject}</p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">User value</p>
                    <p className="text-sm text-slate-300 font-medium">{f.userValue}</p>
                  </div>
                  {f.implementationApproach?.length > 0 && (
                    <div className="flex flex-col gap-2 mt-4 bg-black/20 p-4 rounded-lg border border-white/5">
                      <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest">Implementation Steps</p>
                      <ol className="flex flex-col gap-2 pl-4">
                        {(Array.isArray(f.implementationApproach) ? f.implementationApproach : [f.implementationApproach])
                          .map((step, si) => <li key={si} className="text-[13px] text-slate-300 list-decimal marker:text-blue-500/50">{step}</li>)}
                      </ol>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {future.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold text-white mb-8 tracking-tight">🔭 Future Scope</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {future.map((f, i) => (
                <div key={i} className="bg-[#151b23] border border-white/5 p-6 rounded-xl shadow-lg flex flex-col gap-4 hover:border-purple-500/30 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[17px] font-bold text-white leading-snug">{f.title}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase border ${DIFF_COLOR[f.difficulty] || 'bg-blue-500/15 text-blue-400 border-blue-500/30'}`}>{f.difficulty}</span>
                  </div>
                  <p className="text-[14px] text-slate-300 leading-relaxed">{f.description}</p>
                  {f.reason && <p className="text-[13px] text-emerald-400/90 font-medium bg-emerald-500/10 p-2.5 rounded border border-emerald-500/20">💡 {f.reason}</p>}
                  {f.implementationSteps?.length > 0 && (
                    <ol className="flex flex-col gap-1.5 pl-4 mt-2">
                      {f.implementationSteps.map((s, si) => <li key={si} className="text-[12.5px] text-slate-400 list-disc marker:text-slate-600">{s}</li>)}
                    </ol>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // --- This section shows critical problems ---
  const renderRedFlags = () => (
    <div className="flex flex-col gap-8 animate-fade-in">
      {aiInsights?.redFlags?.length > 0 ? (
        <div className="bg-rose-950/10 border border-rose-500/20 rounded-xl p-8 shadow-xl">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3"><span className="text-2xl text-rose-500">🚨</span> Red Flags</h2>
          <div className="flex flex-col gap-4">
            {aiInsights.redFlags.map((rf, i) => <IssueCard key={i} item={rf} />)}
          </div>
        </div>
      ) : (
        <div className="bg-[#151b23] border border-white/5 rounded-xl p-8 shadow-xl">
          <p className="text-[15px] text-slate-300 leading-relaxed font-medium">No major red flags detected.</p>
        </div>
      )}
    </div>
  );

  const TAB_RENDER = {
    overview: renderOverview,
    tech:     renderTechAPI,
    arch:     renderArchitecture,
    api:      renderAPI,
    db:       renderDB,
    security: renderSecurity,
    ai:       renderAI,
    redflags: renderRedFlags,
  };

  return (
    <div className="min-h-screen bg-[#0f151e] text-[#e2e8f0] pb-24">
      <Navbar />

      {/* Header */}
      <header className="pt-24 md:pt-32 pb-8 border-b border-white/5 bg-gradient-to-b from-[#0a1018] to-transparent">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest mb-3 uppercase">
            <span className="text-blue-400">Analysis Report</span>
            <span className="text-white/20">•</span>
            <span className="text-slate-400">{owner}/{repo}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">{aiInsights?.project?.name || repo}</h1>
        </div>
      </header>

      {/* Layout Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-10 md:gap-16 items-start">
        {/* Sidebar Tabs */}
        <aside className="flex flex-row md:flex-col gap-1.5 sticky top-28 overflow-x-auto pb-4 md:pb-0 z-10 scrollbar-hide">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`
                flex items-center w-auto md:w-full text-left px-5 py-3.5 bg-transparent border text-[14.5px] font-bold rounded-lg cursor-pointer transition-all whitespace-nowrap
                ${activeTab === tab.id 
                  ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 shadow-sm' 
                  : tab.isDanger 
                    ? 'border-transparent text-rose-400/80 hover:text-rose-400 hover:bg-rose-500/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Main Content Area */}
        <main className="w-full min-w-0">
          <div key={activeTab} className="animate-fade-in">
            {TAB_RENDER[activeTab]?.()}
          </div>
        </main>
      </div>
    </div>
  );
}
