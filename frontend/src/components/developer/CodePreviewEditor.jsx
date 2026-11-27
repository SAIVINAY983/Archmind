import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  RefreshCw,
  FileCode,
  Loader2,
} from 'lucide-react';

const CodePreviewEditor = ({
  file,
  onRegenerateFile,
  isRegenerating = false,
}) => {
  const [copied, setCopied] = useState(false);

  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 py-16">
        <FileCode size={48} className="opacity-40 mb-3" />
        <p className="text-xs">Select a file from the explorer to preview source code.</p>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(file.content || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([file.content || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const lines = (file.content || '').split('\n');

  return (
    <div className="flex flex-col h-full bg-dark-950 border border-slate-700/60 rounded-xl overflow-hidden shadow-xl">
      {/* Editor Top Bar */}
      <div className="p-3 border-b border-slate-800 bg-dark-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode size={16} className="text-primary-400 shrink-0" />
          <span className="font-mono text-xs font-semibold text-slate-200 truncate">
            {file.path}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-mono">
            {file.language || 'code'}
          </span>
          <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
            ({lines.length} lines • {file.size ? `${Math.round(file.size / 1024 * 10) / 10} KB` : 'text'})
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            title="Copy Code"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            title="Download File"
          >
            <Download size={12} />
            <span>Download</span>
          </button>

          {onRegenerateFile && (
            <button
              type="button"
              disabled={isRegenerating}
              onClick={() => onRegenerateFile(file.path)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-primary-600/30 hover:bg-primary-600/50 text-primary-300 border border-primary-500/40 text-xs font-medium transition-colors disabled:opacity-50"
              title="Regenerate this specific file from architecture specifications"
            >
              {isRegenerating ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
              <span>Regenerate</span>
            </button>
          )}
        </div>
      </div>

      {/* Code Text Content with Line Numbers */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-300 flex">
        {/* Line Numbers */}
        <div className="select-none pr-4 text-right text-slate-600 font-mono shrink-0">
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Code Content */}
        <pre className="flex-1 overflow-x-auto whitespace-pre font-mono text-slate-200">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodePreviewEditor;
