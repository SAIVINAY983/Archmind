import React, { useState, useEffect } from 'react';
import {
  Code2,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FolderTree,
  FileCode,
  Database,
  Container,
  BookOpen,
  FileText,
  Loader2,
  Layers,
} from 'lucide-react';
import { developerAPI } from '../../services/api';
import ProjectFileExplorer from './ProjectFileExplorer';
import CodePreviewEditor from './CodePreviewEditor';

const DeveloperOutputsDashboard = ({ generationId, architecture }) => {
  const [artifact, setArtifact] = useState(null);
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isRegeneratingAll, setIsRegeneratingAll] = useState(false);
  const [regeneratingPath, setRegeneratingPath] = useState(null);
  const [activeView, setActiveView] = useState('explorer'); // 'explorer' | 'openapi' | 'database' | 'docker' | 'readme' | 'adr'
  const [errorMsg, setErrorMsg] = useState('');

  const fetchArtifacts = async () => {
    if (!generationId) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await developerAPI.getArtifacts(generationId);
      setArtifact(data);
      const fileList = data?.files || [];
      setFiles(fileList);
      if (fileList.length > 0 && !selectedFile) {
        setSelectedFile(fileList.find((f) => f.path === 'README.md') || fileList[0]);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load project artifacts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtifacts();
  }, [generationId]);

  const handleDownloadZip = async () => {
    if (!generationId) return;
    setIsExportingZip(true);
    try {
      const response = await developerAPI.exportZip(generationId);
      const blob = new Blob([response.data], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `archmind-project-${generationId}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download project ZIP archive.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleRegenerateAll = async () => {
    if (!generationId) return;
    setIsRegeneratingAll(true);
    try {
      const { data } = await developerAPI.generateAll(generationId);
      setArtifact(data);
      setFiles(data.files || []);
      if (selectedFile) {
        const freshSelected = (data.files || []).find((f) => f.path === selectedFile.path);
        if (freshSelected) setSelectedFile(freshSelected);
      }
    } catch (err) {
      alert('Failed to regenerate all artifacts.');
    } finally {
      setIsRegeneratingAll(false);
    }
  };

  const handleRegenerateFile = async (filePath) => {
    if (!generationId || !filePath) return;
    setRegeneratingPath(filePath);
    try {
      const { data } = await developerAPI.regenerateFile(generationId, filePath);
      const updatedFile = data.file;
      setFiles((prev) => prev.map((f) => (f.path === filePath ? updatedFile : f)));
      if (selectedFile?.path === filePath) {
        setSelectedFile(updatedFile);
      }
    } catch (err) {
      alert(`Failed to regenerate ${filePath}`);
    } finally {
      setRegeneratingPath(null);
    }
  };

  const consistency = artifact?.consistencyReport || { isConsistent: true, score: 100, checks: [] };

  // View category filter helpers
  const getFilesForView = () => {
    if (activeView === 'openapi') return files.filter((f) => f.category === 'openapi');
    if (activeView === 'database') return files.filter((f) => f.category === 'database');
    if (activeView === 'docker') return files.filter((f) => f.category === 'docker');
    if (activeView === 'readme') return files.filter((f) => f.path === 'README.md');
    if (activeView === 'adr') return files.filter((f) => f.category === 'adr');
    return files;
  };

  const currentDisplayFiles = getFilesForView();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 py-20 gap-3">
        <Loader2 size={36} className="animate-spin text-primary-400" />
        <p className="text-sm">Scaffolding developer-ready code, OpenAPI specs, and container configs...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Consistency & Actions Header Banner */}
      <div className="rounded-xl border border-slate-700/60 bg-dark-900/90 p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600/20 border border-primary-500/40 flex items-center justify-center text-primary-400">
              <Code2 size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-slate-100 text-sm">
                  Developer-Ready Code & Project Outputs
                </h3>
                <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 size={12} />
                  Consistency Score: {consistency.score || 100}%
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Full-stack starter code, OpenAPI 3.1 specifications, database schemas, Dockerfiles, and ADRs.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRegenerateAll}
              disabled={isRegeneratingAll}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-dark-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors disabled:opacity-50"
              title="Regenerate all starter files from current architecture"
            >
              {isRegeneratingAll ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              <span>Regenerate All</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isExportingZip}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-xs text-white transition-colors shadow-lg disabled:opacity-50"
              title="Download Complete Project as ZIP Archive"
            >
              {isExportingZip ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              <span>Download Project (.ZIP)</span>
            </button>
          </div>
        </div>

        {/* Consistency Checks Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 mt-3 pt-3 border-t border-slate-800 text-[11px]">
          {(consistency.checks || []).map((check, i) => (
            <div key={i} className="flex items-start gap-1.5 text-slate-300">
              <CheckCircle2 size={13} className="text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-200">{check.name}: </span>
                <span className="text-slate-400">{check.details}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* View Switcher Pills */}
      <div className="flex overflow-x-auto gap-2 pb-1 text-xs">
        {[
          { id: 'explorer', label: 'All Project Files', icon: FolderTree },
          { id: 'openapi', label: 'OpenAPI 3.1 Specs', icon: FileCode },
          { id: 'database', label: 'SQL & Database Models', icon: Database },
          { id: 'docker', label: 'Docker & Compose', icon: Container },
          { id: 'readme', label: 'Project README', icon: FileText },
          { id: 'adr', label: 'Architecture Decisions (ADR)', icon: BookOpen },
        ].map((v) => (
          <button
            key={v.id}
            onClick={() => {
              setActiveView(v.id);
              const list =
                v.id === 'openapi'
                  ? files.filter((f) => f.category === 'openapi')
                  : v.id === 'database'
                  ? files.filter((f) => f.category === 'database')
                  : v.id === 'docker'
                  ? files.filter((f) => f.category === 'docker')
                  : v.id === 'readme'
                  ? files.filter((f) => f.path === 'README.md')
                  : v.id === 'adr'
                  ? files.filter((f) => f.category === 'adr')
                  : files;
              if (list.length > 0) setSelectedFile(list[0]);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
              activeView === v.id
                ? 'bg-primary-600/30 text-primary-300 border border-primary-500/50 font-semibold'
                : 'bg-dark-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <v.icon size={14} />
            <span>{v.label}</span>
          </button>
        ))}
      </div>

      {/* Main Workspace (Explorer + Code Editor) */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-[500px]">
        {/* Left File Tree */}
        <div className="w-full md:w-64 lg:w-72 shrink-0">
          <ProjectFileExplorer
            files={currentDisplayFiles}
            selectedFile={selectedFile}
            onSelectFile={setSelectedFile}
          />
        </div>

        {/* Right Code Preview & Editor */}
        <div className="flex-1 min-w-0">
          <CodePreviewEditor
            file={selectedFile}
            onRegenerateFile={handleRegenerateFile}
            isRegenerating={regeneratingPath === selectedFile?.path}
          />
        </div>
      </div>
    </div>
  );
};

export default DeveloperOutputsDashboard;
