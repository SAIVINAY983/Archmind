import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  FileSpreadsheet,
  File,
  ChevronDown,
  ChevronRight,
  Server,
  Globe,
  Database,
  Container,
  BookOpen,
} from 'lucide-react';

const CATEGORY_ICONS = {
  backend: Server,
  frontend: Globe,
  database: Database,
  docker: Container,
  openapi: FileCode,
  adr: BookOpen,
  docs: FileText,
  config: FileSpreadsheet,
};

const ProjectFileExplorer = ({ files = [], selectedFile, onSelectFile }) => {
  const [openFolders, setOpenFolders] = useState({
    backend: true,
    frontend: true,
    docs: true,
    database: true,
    docker: true,
  });

  const toggleFolder = (folderName) => {
    setOpenFolders((prev) => ({ ...prev, [folderName]: !prev[folderName] }));
  };

  // Group files by root directory / category
  const groups = {
    backend: [],
    frontend: [],
    database: [],
    docker: [],
    docs: [],
    root: [],
  };

  files.forEach((file) => {
    const path = file.path || '';
    if (path.startsWith('backend/')) groups.backend.push(file);
    else if (path.startsWith('frontend/')) groups.frontend.push(file);
    else if (path.startsWith('database/')) groups.database.push(file);
    else if (path.startsWith('docs/')) groups.docs.push(file);
    else if (path.includes('docker') || path.includes('.dockerignore')) groups.docker.push(file);
    else groups.root.push(file);
  });

  const renderFolder = (name, label, iconKey, fileList) => {
    if (fileList.length === 0) return null;
    const isOpen = openFolders[name];
    const IconComp = CATEGORY_ICONS[iconKey] || Folder;

    return (
      <div key={name} className="space-y-1">
        <button
          type="button"
          onClick={() => toggleFolder(name)}
          className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-800/60 text-xs font-semibold text-slate-300 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            <IconComp size={14} className="text-primary-400" />
            <span>{label}</span>
          </div>
          <span className="text-[10px] text-slate-400">({fileList.length})</span>
        </button>

        {isOpen && (
          <div className="pl-4 space-y-0.5 border-l border-slate-700/40 ml-2">
            {fileList.map((file) => {
              const isSelected = selectedFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => onSelectFile(file)}
                  className={`w-full flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors truncate ${
                    isSelected
                      ? 'bg-primary-600/30 text-primary-300 font-semibold border border-primary-500/40'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                  title={file.path}
                >
                  <File size={12} className={isSelected ? 'text-primary-400' : 'text-slate-500'} />
                  <span className="truncate">{file.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-dark-900/90 border border-slate-700/60 rounded-xl overflow-hidden shadow-lg">
      <div className="p-3 border-b border-slate-700/60 bg-slate-900/80 flex items-center justify-between">
        <span className="text-xs font-heading font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <FolderOpen size={14} className="text-primary-400" />
          Project Files
        </span>
        <span className="text-[11px] text-slate-400 font-mono">{files.length} files</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {renderFolder('backend', 'backend/', 'backend', groups.backend)}
        {renderFolder('frontend', 'frontend/', 'frontend', groups.frontend)}
        {renderFolder('database', 'database/', 'database', groups.database)}
        {renderFolder('docker', 'docker & compose/', 'docker', groups.docker)}
        {renderFolder('docs', 'docs & adr/', 'docs', groups.docs)}

        {/* Root level files (README, .env, docker-compose) */}
        {groups.root.length > 0 && (
          <div className="pt-2 border-t border-slate-700/40 space-y-0.5">
            {groups.root.map((file) => {
              const isSelected = selectedFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => onSelectFile(file)}
                  className={`w-full flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors truncate ${
                    isSelected
                      ? 'bg-primary-600/30 text-primary-300 font-semibold border border-primary-500/40'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <FileText size={12} className={isSelected ? 'text-primary-400' : 'text-slate-500'} />
                  <span className="truncate">{file.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectFileExplorer;
