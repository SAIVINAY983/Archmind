import React, { useState } from 'react';
import { FileCode, Copy, Check, Download, AlertTriangle, Terminal, Shield } from 'lucide-react';

const TerraformGenerator = ({ terraformFiles = [], provider = 'aws', onExportZip }) => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeFile = terraformFiles[selectedFileIdx] || terraformFiles[0];

  const handleCopy = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Safety Notice Warning Banner */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
        <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1">
          <p className="font-semibold text-amber-300">Terraform Execution Safety Notice:</p>
          <p className="leading-relaxed">
            ArchMind generates modular Infrastructure as Code templates for your review. ArchMind will <strong>never execute Terraform commands or deploy live cloud infrastructure automatically</strong>. Always inspect the generated templates, configure your secrets in <code className="bg-slate-800 px-1 py-0.5 rounded text-amber-200">terraform.tfvars</code>, and run <code className="bg-slate-800 px-1 py-0.5 rounded text-amber-200">terraform plan</code> before applying.
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[550px]">
        {/* Left: File Tree Explorer */}
        <div className="w-full md:w-64 border-r border-slate-800 bg-slate-900/60 p-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1.5">
                <Terminal size={14} className="text-primary-400" />
                Templates ({terraformFiles.length})
              </span>
              <span className="text-[10px] text-slate-500">{provider.toUpperCase()}</span>
            </div>

            <div className="space-y-1">
              {terraformFiles.map((file, idx) => (
                <button
                  key={file.path || idx}
                  onClick={() => setSelectedFileIdx(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono flex items-center gap-2 transition-colors ${
                    selectedFileIdx === idx
                      ? 'bg-primary-500/20 text-primary-300 font-semibold border border-primary-500/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <FileCode size={14} className={selectedFileIdx === idx ? 'text-primary-400' : 'text-slate-500'} />
                  <span className="truncate">{file.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Download Full ZIP Button */}
          {onExportZip && (
            <div className="pt-3 border-t border-slate-800">
              <button
                onClick={onExportZip}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/25 transition-all"
              >
                <Download size={14} /> Download Project (.ZIP)
              </button>
            </div>
          )}
        </div>

        {/* Right: Code Viewer */}
        <div className="flex-1 flex flex-col bg-slate-950">
          {/* Header Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/40">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
              <FileCode size={14} className="text-primary-400" />
              <span>{activeFile?.path || activeFile?.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title="Copy to clipboard"
              >
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={handleDownloadSingle}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title="Download this file"
              >
                <Download size={13} /> Download
              </button>
            </div>
          </div>

          {/* Code Content with Line Numbers */}
          <div className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-200 leading-relaxed">
            <pre className="flex">
              <span className="select-none pr-4 text-slate-600 text-right">
                {activeFile?.content
                  ?.split('\n')
                  .map((_, i) => i + 1)
                  .join('\n')}
              </span>
              <code className="text-slate-100 whitespace-pre">{activeFile?.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TerraformGenerator;
