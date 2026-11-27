import React, { useState } from 'react';
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Download,
  History,
  Save,
  Layers,
  ChevronDown,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  RefreshCw,
  FileImage,
  FileCode,
  FileText,
  Bot,
  LayoutGrid,
} from 'lucide-react';

const ArchitectureToolbar = ({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFitView,
  onAutoLayout,
  isFullscreen,
  onToggleFullscreen,
  onExport,
  isExporting = false,
  onToggleLibrary,
  showLibrary,
  onToggleVersions,
  onSaveCanvas,
  isSaving = false,
  hasUnsavedChanges = false,
  validationIssueCount = 0,
  onOpenValidation,
  onRerunValidation,
  isValidating = false,
  onToggleAssistant,
  showAssistant = false,
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);

  return (
    <div className="canvas-ui-exclude absolute top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
      {/* Left Toolbar Group: Library, Undo/Redo, Zoom/Fit */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl border border-slate-700/70 bg-dark-900/90 backdrop-blur-md shadow-xl pointer-events-auto">
        <button
          type="button"
          onClick={onToggleLibrary}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            showLibrary
              ? 'bg-primary-600 text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
          title="Toggle Component Library"
        >
          <Layers size={14} />
          <span className="hidden sm:inline">Components</span>
        </button>

        <div className="h-4 w-px bg-slate-700/60 mx-1" />

        <button
          type="button"
          disabled={!canUndo}
          onClick={onUndo}
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={15} />
        </button>
        <button
          type="button"
          disabled={!canRedo}
          onClick={onRedo}
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          title="Redo (Ctrl+Shift+Z / Ctrl+Y)"
        >
          <Redo2 size={15} />
        </button>

        <div className="h-4 w-px bg-slate-700/60 mx-1" />

        <button
          type="button"
          onClick={onZoomIn}
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="Zoom In"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="Zoom Out"
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          onClick={onFitView}
          className="px-2 py-1 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="Fit view to all nodes"
        >
          Fit View
        </button>
        <button
          type="button"
          onClick={onAutoLayout}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-primary-300 hover:bg-primary-500/20 transition-colors"
          title="Auto-align and tidy node spacing"
        >
          <LayoutGrid size={13} />
          <span>Auto-Align</span>
        </button>
      </div>

      {/* Right Toolbar Group: Validation Alert, Save, Versions, Export, Fullscreen */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl border border-slate-700/70 bg-dark-900/90 backdrop-blur-md shadow-xl pointer-events-auto">
        {/* Validation Status Indicator */}
        {validationIssueCount > 0 ? (
          <button
            type="button"
            onClick={onOpenValidation}
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-medium hover:bg-amber-500/25 transition-colors"
            title={`${validationIssueCount} architecture issues flagged. Click to inspect.`}
          >
            <ShieldAlert size={14} className="text-amber-400" />
            <span>{validationIssueCount} Issues</span>
          </button>
        ) : (
          <span className="hidden md:flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs">
            <CheckCircle2 size={13} />
            <span>Valid</span>
          </span>
        )}

        <button
          type="button"
          onClick={onRerunValidation}
          disabled={isValidating}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Re-run Architecture Validation"
        >
          <RefreshCw size={14} className={isValidating ? 'animate-spin' : ''} />
        </button>

        <div className="h-4 w-px bg-slate-700/60 mx-1" />

        {/* Save Canvas Action */}
        <button
          type="button"
          onClick={onSaveCanvas}
          disabled={isSaving}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            hasUnsavedChanges
              ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-md'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
          title="Persist canvas changes to database"
        >
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          <span>{isSaving ? 'Saving...' : hasUnsavedChanges ? 'Save Changes' : 'Saved'}</span>
        </button>

        {/* Versions Button */}
        <button
          type="button"
          onClick={onToggleVersions}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="View & manage architecture version history"
        >
          <History size={14} className="text-accent-400" />
          <span className="hidden sm:inline">Versions</span>
        </button>

        {/* AI Assistant Button */}
        <button
          type="button"
          onClick={onToggleAssistant}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            showAssistant
              ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-md'
              : 'text-primary-300 hover:bg-slate-800'
          }`}
          title="Toggle AI Engineering Assistant"
        >
          <Bot size={14} className={showAssistant ? 'text-white' : 'text-primary-400'} />
          <span className="hidden sm:inline">AI Assistant</span>
        </button>

        {/* Export Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowExportMenu((prev) => !prev)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-dark-800 hover:bg-slate-700 border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors"
            title="Export architecture diagram"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Export</span>
            <ChevronDown size={12} className="text-slate-400" />
          </button>

          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-40 rounded-xl border border-slate-700 bg-dark-900 p-1.5 shadow-2xl z-50">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => {
                  setShowExportMenu(false);
                  onExport('png');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <FileImage size={14} className="text-sky-400" />
                <span>Export PNG</span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => {
                  setShowExportMenu(false);
                  onExport('svg');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <FileCode size={14} className="text-emerald-400" />
                <span>Export SVG</span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => {
                  setShowExportMenu(false);
                  onExport('pdf');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <FileText size={14} className="text-amber-400" />
                <span>Export PDF</span>
              </button>
            </div>
          )}
        </div>

        {/* Fullscreen Toggle */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
    </div>
  );
};

export default ArchitectureToolbar;
