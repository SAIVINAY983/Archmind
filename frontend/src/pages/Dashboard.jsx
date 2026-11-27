import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { architectureAPI, generateAPI } from '../services/api';
import DiagramBoard from '../components/DiagramBoard';
import HistorySidebar from '../components/HistorySidebar';
import RequirementAnalysisPanel from '../components/architecture/RequirementAnalysisPanel';
import ValidationPanel from '../components/architecture/ValidationPanel';
import ScorePanel from '../components/architecture/ScorePanel';
import AlternativesPanel from '../components/architecture/AlternativesPanel';
import EngineeringAssistantPanel from '../components/assistant/EngineeringAssistantPanel';
import DeveloperOutputsDashboard from '../components/developer/DeveloperOutputsDashboard';
import CloudIntelligenceDashboard from '../components/cloud/CloudIntelligenceDashboard';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import ProjectsView from '../components/dashboard/ProjectsView';
import TemplatesView from '../components/dashboard/TemplatesView';
import SettingsView from '../components/dashboard/SettingsView';

import {
  Send,
  Layout,
  Database,
  Server,
  ShieldCheck,
  Cpu,
  ChevronRight,
  Loader2,
  Code,
  ClipboardList,
  ShieldAlert,
  Award,
  GitCompare,
  Sparkles,
  AlertCircle,
  X,
  Bot,
  Code2,
  Cloud,
} from 'lucide-react';

const TABS = [
  { id: 'diagram', label: 'Architecture Diagram', icon: Layout },
  { id: 'hld', label: 'HLD', icon: Server },
  { id: 'lld', label: 'LLD', icon: Code },
  { id: 'db', label: 'Database Schema', icon: Database },
  { id: 'apis', label: 'API Specifications', icon: Cpu },
  { id: 'requirements', label: 'Requirement Analysis', icon: ClipboardList },
  { id: 'validation', label: 'Validation', icon: ShieldAlert },
  { id: 'score', label: 'Architecture Score', icon: Award },
  { id: 'alternatives', label: 'Alternatives', icon: GitCompare },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
  { id: 'developer', label: 'Developer Outputs', icon: Code2 },
  { id: 'cloud', label: 'Cloud Intelligence', icon: Cloud },
];

const Dashboard = () => {
  // Navigation & Workspace State
  const [activeNav, setActiveNav] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState([]);

  // Architecture Studio State
  const [prompt, setPrompt] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [generationId, setGenerationId] = useState(null);
  const [analyzedRequirements, setAnalyzedRequirements] = useState(null);
  const [isEditingRequirements, setIsEditingRequirements] = useState(false);
  const [result, setResult] = useState(null);
  const [validation, setValidation] = useState(null);
  const [scores, setScores] = useState(null);
  const [alternatives, setAlternatives] = useState(null);
  const [aiMetadata, setAiMetadata] = useState(null);

  const [activeTab, setActiveTab] = useState('diagram');
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Auth & Session Check
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!token || !savedUser) {
      navigate('/login');
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch (err) {
      console.error('Failed to parse user session', err);
      navigate('/login');
    }
  }, [navigate]);

  // Fetch full user history for metrics and projects list
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await generateAPI.getHistory();
        setHistory(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to fetch history', err);
      }
    };
    fetchHistory();
  }, [historyRefresh]);

  const handleAnalyzeRequirements = async () => {
    if (!prompt.trim()) return;
    setErrorMsg('');
    setAnalyzing(true);
    try {
      const { data } = await architectureAPI.analyzeRequirements(prompt);
      setAnalyzedRequirements(data.analyzedRequirements);
      setAiMetadata((prev) => ({ ...prev, analysis: data.aiMetadata }));
      setIsEditingRequirements(true);
      setActiveTab('requirements');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to analyze requirements.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setErrorMsg('');
    setLoading(true);
    try {
      const { data } = await architectureAPI.generate(
        prompt,
        isEditingRequirements ? analyzedRequirements : null
      );
      setGenerationId(data._id || null);
      setAnalyzedRequirements(data.analyzedRequirements || null);
      setIsEditingRequirements(false);
      setResult(data.architecture);
      setValidation(data.validation || null);
      setScores(data.scores || null);
      setAlternatives(data.alternatives || null);
      setAiMetadata(data.aiMetadata || null);
      setHistoryRefresh((n) => n + 1);
      setActiveTab('diagram');
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message ||
          'Failed to generate architecture. Please check your AI provider configuration.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRevalidate = async () => {
    if (!result) return;
    setErrorMsg('');
    setValidating(true);
    try {
      const { data: valData } = await architectureAPI.validate(result, analyzedRequirements);
      setValidation(valData);
      const { data: scoreData } = await architectureAPI.score(result, valData, analyzedRequirements);
      setScores(scoreData);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to re-validate architecture.');
    } finally {
      setValidating(false);
    }
  };

  const handleGenerateAlternatives = async () => {
    if (!prompt.trim()) return;
    setErrorMsg('');
    setLoadingAlternatives(true);
    try {
      const { data } = await architectureAPI.alternatives(prompt, analyzedRequirements, generationId);
      setAlternatives(data.alternatives);
      setAiMetadata((prev) => ({ ...prev, alternatives: data.aiMetadata }));
      setHistoryRefresh((n) => n + 1);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate architecture alternatives.');
    } finally {
      setLoadingAlternatives(false);
    }
  };

  const handleSelectHistory = (item) => {
    setErrorMsg('');
    if (item && item.architecture) {
      setGenerationId(item._id || null);
      setPrompt(item.prompt || '');
      setAnalyzedRequirements(item.analyzedRequirements || null);
      setIsEditingRequirements(false);
      setResult(item.architecture);
      setValidation(item.validation || null);
      setScores(item.scores || null);
      setAlternatives(item.alternatives || null);
      setAiMetadata(item.aiMetadata || null);
    } else {
      setGenerationId(null);
      setResult(item);
      setValidation(null);
      setScores(null);
      setAlternatives(null);
      setAnalyzedRequirements(null);
    }
    setActiveTab('diagram');
    setActiveNav('generator');
  };

  const handleUseTemplate = (tmplPrompt) => {
    setPrompt(tmplPrompt);
    setErrorMsg('');
    setActiveNav('generator');
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  return (
    <div className="flex h-screen bg-dark-900 text-slate-100 overflow-hidden font-sans selection:bg-primary-500/30 selection:text-primary-200">
      {/* 1. Collapsible & Responsive Sidebar */}
      <DashboardSidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        user={user}
        onLogout={handleLogout}
        projectCount={history.length}
      />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <DashboardHeader
          activeNav={activeNav}
          onOpenMobile={() => setMobileSidebarOpen(true)}
          onNavigate={setActiveNav}
          user={user}
          onLogout={handleLogout}
          aiMetadata={aiMetadata}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* View Switcher Container */}
        <div className="flex-1 overflow-y-auto">
          {/* VIEW: OVERVIEW */}
          {activeNav === 'overview' && (
            <DashboardOverview
              user={user}
              history={history}
              onNavigate={setActiveNav}
              onSelectProject={handleSelectHistory}
              onUseTemplate={handleUseTemplate}
            />
          )}

          {/* VIEW: MY PROJECTS */}
          {activeNav === 'projects' && (
            <ProjectsView
              history={history}
              onSelectProject={handleSelectHistory}
              onNavigate={setActiveNav}
            />
          )}

          {/* VIEW: TEMPLATES */}
          {activeNav === 'templates' && (
            <TemplatesView onUseTemplate={handleUseTemplate} />
          )}

          {/* VIEW: SETTINGS */}
          {activeNav === 'settings' && (
            <SettingsView user={user} onLogout={handleLogout} />
          )}

          {/* VIEW: ARCHITECTURE STUDIO (12 Tabs + Interactive Editor) */}
          {activeNav === 'generator' && (
            <div className="flex h-full flex-col lg:flex-row overflow-hidden p-3 sm:p-5 gap-5">
              {/* Studio Left Panel: Input, Actions, Scalability & History */}
              <div className="flex w-full lg:w-1/3 flex-col gap-4 overflow-y-auto pr-1">
                <div className="glass rounded-2xl p-5 border border-slate-800 shadow-xl bg-dark-950/80">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-heading font-semibold flex items-center gap-2 text-white">
                      <Cpu size={18} className="text-primary-400" />
                      Architecture Studio
                    </h2>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary-500/10 text-primary-300 border border-primary-500/20">
                      AI Powered
                    </span>
                  </div>

                  <form onSubmit={handleGenerate} className="space-y-3">
                    <textarea
                      className="w-full h-28 rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all resize-none font-sans"
                      placeholder="Describe your product requirements (e.g., 'Build an e-commerce platform for 100,000 daily users with payments, auth, product catalog, and order tracking')"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleAnalyzeRequirements}
                        disabled={analyzing || loading || !prompt.trim()}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900 hover:bg-slate-800 py-2.5 px-3 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-50"
                      >
                        {analyzing ? (
                          <>
                            <Loader2 className="animate-spin" size={14} />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Sparkles size={14} className="text-accent-400" />
                            Analyze
                          </>
                        )}
                      </button>
                      <button
                        type="submit"
                        disabled={loading || analyzing || !prompt.trim()}
                        className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 py-2.5 px-3 text-xs font-semibold text-white shadow-md shadow-primary-900/20 transition-all disabled:opacity-50"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="animate-spin" size={14} />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Send size={14} />
                            Generate Design
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {errorMsg && (
                    <div className="mt-3 flex items-start justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                      <div className="flex items-start gap-2">
                        <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
                        <span>{errorMsg}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setErrorMsg('')}
                        className="text-rose-400 hover:text-rose-200"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {result && (
                  <div className="glass rounded-2xl p-5 border border-slate-800 bg-dark-950/80 shadow-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-heading font-semibold flex items-center gap-2 text-white">
                        <ShieldCheck size={16} className="text-emerald-400" />
                        Scalability Highlights
                      </h2>
                      {scores?.overallScore !== undefined && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('score')}
                          className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors"
                        >
                          Score: {scores.overallScore}/100
                        </button>
                      )}
                    </div>
                    <ul className="space-y-2">
                      {result.scalability?.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <ChevronRight size={14} className="mt-0.5 text-primary-400 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <HistorySidebar
                  onSelectHistory={handleSelectHistory}
                  refreshTrigger={historyRefresh}
                />
              </div>

              {/* Studio Right Panel: 12-Tab Visualization Dashboard */}
              <div className="flex flex-1 flex-col glass rounded-2xl overflow-hidden min-h-[500px] border border-slate-800 bg-dark-950/90 shadow-2xl">
                {/* Studio Tabs Header */}
                <div className="flex overflow-x-auto border-b border-slate-800 bg-slate-900/60 no-scrollbar">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap transition-colors relative ${
                        activeTab === tab.id
                          ? 'text-primary-400 bg-primary-500/10 border-b-2 border-primary-400 font-semibold'
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                      }`}
                    >
                      <tab.icon size={14} />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Studio Tab Body */}
                <div className={`flex-1 overflow-auto ${activeTab === 'diagram' ? 'p-0' : 'p-6'}`}>
                  {activeTab === 'requirements' ? (
                    <RequirementAnalysisPanel
                      analysis={analyzedRequirements}
                      onChange={setAnalyzedRequirements}
                      editable={isEditingRequirements || !result}
                      onConfirmGenerate={handleGenerate}
                      loading={loading}
                    />
                  ) : activeTab === 'alternatives' ? (
                    <AlternativesPanel
                      alternativesData={alternatives}
                      onGenerateAlternatives={handleGenerateAlternatives}
                      loading={loadingAlternatives}
                      hasPrompt={Boolean(prompt.trim())}
                    />
                  ) : !result ? (
                    <div className="flex h-full flex-col items-center justify-center text-slate-500 py-20">
                      <Layout size={48} className="mb-4 opacity-40 text-primary-400" />
                      <p className="text-sm font-medium text-slate-400">
                        Ready to design your architecture.
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Enter your product requirements on the left or select a template to begin.
                      </p>
                    </div>
                  ) : (
                    <div className="h-full">
                      {activeTab === 'diagram' && (
                        <DiagramBoard
                          data={result.diagramData}
                          generationId={generationId}
                          validation={validation}
                          requirements={analyzedRequirements || prompt}
                          onSaveArchitecture={(updatedData) => {
                            if (updatedData.architecture) setResult(updatedData.architecture);
                            if (updatedData.validation) setValidation(updatedData.validation);
                            if (updatedData.scores) setScores(updatedData.scores);
                            setHistoryRefresh((n) => n + 1);
                          }}
                          onOpenValidation={() => setActiveTab('validation')}
                          onRerunValidation={handleRevalidate}
                          isValidating={validating}
                        />
                      )}

                      {activeTab === 'hld' && (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {result.hld?.components?.map((comp, i) => (
                              <div
                                key={i}
                                className="rounded-xl border border-slate-800 p-4 bg-slate-900/60 hover:border-primary-500/40 transition-colors"
                              >
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <h3 className="font-heading font-bold text-primary-400">
                                    {comp.name}
                                  </h3>
                                  {comp.tier && (
                                    <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                      {comp.tier}
                                    </span>
                                  )}
                                </div>
                                {comp.technology && (
                                  <p className="text-xs text-emerald-400 font-medium mb-1.5">
                                    {comp.technology}
                                  </p>
                                )}
                                <p className="text-xs text-slate-300 leading-relaxed">
                                  {comp.description}
                                </p>
                              </div>
                            ))}
                          </div>

                          {result.infrastructure && (
                            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                              <h3 className="font-heading font-bold text-slate-100 mb-3 text-sm">
                                Infrastructure Recommendations
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {Object.entries(result.infrastructure).map(([key, val]) => (
                                  <div
                                    key={key}
                                    className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-semibold capitalize text-slate-200">
                                        {key.replace(/([A-Z])/g, ' $1')}
                                      </span>
                                      <span
                                        className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                          val?.needed
                                            ? 'bg-emerald-500/20 text-emerald-300'
                                            : 'bg-slate-700/60 text-slate-400'
                                        }`}
                                      >
                                        {val?.needed ? 'Recommended' : 'Optional'}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-400">{val?.recommendation}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {activeTab === 'lld' && (
                        <div className="space-y-6">
                          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
                            <h3 className="font-heading font-bold text-accent-400 mb-3 text-sm">
                              Core Design Patterns
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {(result.lld?.designPatterns || result.lld?.patterns || []).map(
                                (p, i) => (
                                  <span
                                    key={i}
                                    className="px-3 py-1 bg-accent-500/10 text-accent-300 border border-accent-500/30 rounded-full text-xs"
                                  >
                                    {p}
                                  </span>
                                )
                              )}
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
                            <h3 className="font-heading font-bold text-emerald-400 mb-3 text-sm">
                              Technology Recommendations
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {(result.lld?.technologyRecommendations || result.lld?.techStack || []).map(
                                (t, i) => (
                                  <span
                                    key={i}
                                    className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full text-xs"
                                  >
                                    {t}
                                  </span>
                                )
                              )}
                            </div>
                          </div>

                          <div>
                            <h3 className="font-heading font-bold text-primary-400 mb-3 text-sm">
                              Service Responsibilities
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {(result.lld?.serviceResponsibilities || result.lld?.services || []).map(
                                (svc, i) => (
                                  <div
                                    key={i}
                                    className="rounded-xl border border-slate-800 p-4 bg-slate-900/60"
                                  >
                                    <h4 className="font-bold text-slate-200 mb-2 text-xs">
                                      {svc.name}
                                    </h4>
                                    <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                                      {svc.responsibilities?.map((r, j) => (
                                        <li key={j}>{r}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )
                              )}
                            </div>
                          </div>

                          {((result.lld?.errorHandlingStrategies || []).length > 0 ||
                            (result.lld?.communicationProtocols || []).length > 0) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="rounded-xl border border-slate-800 p-4 bg-slate-900/60">
                                <h4 className="font-bold text-amber-300 text-xs mb-2">
                                  Error-Handling Strategies
                                </h4>
                                <ul className="space-y-1 text-xs text-slate-300">
                                  {(result.lld?.errorHandlingStrategies || []).map((item, idx) => (
                                    <li key={idx}>• {item}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="rounded-xl border border-slate-800 p-4 bg-slate-900/60">
                                <h4 className="font-bold text-sky-300 text-xs mb-2">
                                  Communication Protocols
                                </h4>
                                <ul className="space-y-1 text-xs text-slate-300">
                                  {(result.lld?.communicationProtocols || []).map((item, idx) => (
                                    <li key={idx}>• {item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {activeTab === 'db' && (
                        <div className="space-y-6">
                          {result.dbSchema?.tables?.map((table, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-slate-800 overflow-hidden"
                            >
                              <div className="bg-slate-850 px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-bold text-emerald-400 text-sm">{table.name}</h3>
                                <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                                  {table.primaryKey && <span>PK: {table.primaryKey}</span>}
                                  {table.indexes?.length > 0 && (
                                    <span>• Indexes: {table.indexes.join(', ')}</span>
                                  )}
                                </div>
                              </div>
                              <table className="w-full text-left text-xs">
                                <thead>
                                  <tr className="bg-slate-900/50 text-slate-400">
                                    <th className="px-4 py-2">Column</th>
                                    <th className="px-4 py-2">Type</th>
                                    <th className="px-4 py-2">Constraints</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {table.columns?.map((col, j) => (
                                    <tr key={j} className="border-t border-slate-800">
                                      <td className="px-4 py-2 font-mono text-slate-200">
                                        {col.name}
                                      </td>
                                      <td className="px-4 py-2 text-slate-400">{col.type}</td>
                                      <td className="px-4 py-2 text-xs text-slate-400">
                                        {col.constraints || '-'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeTab === 'apis' && (
                        <div className="space-y-3">
                          {result.apis?.map((api, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-slate-800 p-4 bg-slate-900/60 hover:border-primary-500/30 transition-colors"
                            >
                              <div className="flex flex-wrap items-center gap-3">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                                    api.method === 'GET'
                                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                      : api.method === 'POST'
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                      : api.method === 'DELETE'
                                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                  }`}
                                >
                                  {api.method}
                                </span>
                                <code className="text-xs font-mono text-slate-200">{api.path}</code>
                                {api.authRequired !== undefined && (
                                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                    {api.authRequired ? 'Auth Required' : 'Public'}
                                  </span>
                                )}
                                <span className="text-xs text-slate-400 ml-auto">
                                  {api.description}
                                </span>
                              </div>
                              {(api.statusCodes?.length > 0 ||
                                api.requestBody ||
                                api.responseStructure) && (
                                <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 text-xs text-slate-400 flex flex-wrap gap-4">
                                  {api.statusCodes?.length > 0 && (
                                    <span>Status: {api.statusCodes.join(', ')}</span>
                                  )}
                                  {api.requestBody && (
                                    <span>
                                      Body:{' '}
                                      {typeof api.requestBody === 'string'
                                        ? api.requestBody
                                        : JSON.stringify(api.requestBody)}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {activeTab === 'validation' && (
                        <ValidationPanel
                          validation={validation}
                          onRevalidate={handleRevalidate}
                          loading={validating}
                        />
                      )}

                      {activeTab === 'score' && <ScorePanel scores={scores} />}

                      {activeTab === 'assistant' && (
                        <div className="h-full">
                          <EngineeringAssistantPanel
                            generationId={generationId}
                            currentArchitecture={result}
                            onArchitectureModified={(payload) => {
                              if (payload.architecture) setResult(payload.architecture);
                              if (payload.validation) setValidation(payload.validation);
                              if (payload.scores) setScores(payload.scores);
                              setHistoryRefresh((n) => n + 1);
                            }}
                          />
                        </div>
                      )}

                      {activeTab === 'developer' && (
                        <div className="h-full">
                          <DeveloperOutputsDashboard
                            generationId={generationId}
                            architecture={result}
                          />
                        </div>
                      )}

                      {activeTab === 'cloud' && (
                        <div className="h-full">
                          <CloudIntelligenceDashboard
                            generationId={generationId}
                            architecture={result}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
