import React from 'react';
import { ClipboardList, AlertCircle, Sparkles, Edit3 } from 'lucide-react';

const ListField = ({ label, items = [], editable, onChange }) => {
  const valueStr = Array.isArray(items) ? items.join('\n') : '';
  return (
    <div className="bg-dark-800/80 p-4 rounded-lg border border-slate-700/50">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
        {label}
      </label>
      {editable ? (
        <textarea
          rows={3}
          value={valueStr}
          onChange={(e) =>
            onChange(
              e.target.value
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
          placeholder="One item per line..."
          className="w-full rounded-md bg-slate-900/70 border border-slate-700 p-2.5 text-sm text-slate-200 outline-none focus:border-primary-500 resize-y"
        />
      ) : (
        <ul className="space-y-1.5 text-sm text-slate-300">
          {items.length === 0 ? (
            <li className="text-slate-500 italic">None specified</li>
          ) : (
            items.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-primary-400 mt-1">•</span>
                <span>{item}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

const RequirementAnalysisPanel = ({
  analysis,
  onChange,
  editable = false,
  onConfirmGenerate,
  loading = false,
}) => {
  if (!analysis) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-slate-500 py-12">
        <ClipboardList size={48} className="mb-3 opacity-50" />
        <p className="text-sm">Run "Analyze Requirements" or generate an architecture to view the requirement breakdown.</p>
      </div>
    );
  }

  const updateField = (field, value) => {
    if (onChange) {
      onChange({ ...analysis, [field]: value });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-heading font-bold text-slate-100 flex items-center gap-2">
            <ClipboardList size={20} className="text-primary-400" />
            Intelligent Requirement Analysis
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {editable
              ? 'Review and edit the extracted requirements below before generating the architecture.'
              : 'Structured requirements extracted and inferred from your prompt.'}
          </p>
        </div>
        {editable && onConfirmGenerate && (
          <button
            type="button"
            onClick={onConfirmGenerate}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-primary-600 hover:bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            <Sparkles size={16} />
            {loading ? 'Generating Architecture...' : 'Generate Architecture from Analysis'}
          </button>
        )}
      </div>

      {/* Core Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { key: 'projectType', label: 'Project Type' },
          { key: 'applicationCategory', label: 'Application Category' },
          { key: 'targetUsers', label: 'Target Users' },
          { key: 'expectedTraffic', label: 'Expected Traffic / Scale' },
          { key: 'deploymentPreferences', label: 'Deployment Preferences' },
        ].map(({ key, label }) => (
          <div key={key} className="bg-dark-800/80 p-4 rounded-lg border border-slate-700/50">
            <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <span>{label}</span>
              {editable && <Edit3 size={12} className="text-slate-500" />}
            </label>
            {editable ? (
              <input
                type="text"
                value={analysis[key] || ''}
                onChange={(e) => updateField(key, e.target.value)}
                className="w-full rounded-md bg-slate-900/70 border border-slate-700 px-3 py-1.5 text-sm text-slate-200 outline-none focus:border-primary-500"
              />
            ) : (
              <p className="text-sm text-slate-200">{analysis[key] || 'Not specified'}</p>
            )}
          </div>
        ))}

        <div className="bg-dark-800/80 p-4 rounded-lg border border-slate-700/50">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Recommended Database
          </label>
          {editable ? (
            <input
              type="text"
              value={analysis.databaseRequirements?.recommendedType || ''}
              onChange={(e) =>
                updateField('databaseRequirements', {
                  ...analysis.databaseRequirements,
                  recommendedType: e.target.value,
                })
              }
              className="w-full rounded-md bg-slate-900/70 border border-slate-700 px-3 py-1.5 text-sm text-slate-200 outline-none focus:border-primary-500"
            />
          ) : (
            <p className="text-sm text-emerald-300 font-medium">
              {analysis.databaseRequirements?.recommendedType || 'Relational (PostgreSQL)'}
            </p>
          )}
          {analysis.databaseRequirements?.reasoning && (
            <p className="text-xs text-slate-400 mt-1">{analysis.databaseRequirements.reasoning}</p>
          )}
        </div>
      </div>

      {/* Requirement Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ListField
          label="Functional Requirements"
          items={analysis.functionalRequirements}
          editable={editable}
          onChange={(val) => updateField('functionalRequirements', val)}
        />
        <ListField
          label="Non-Functional Requirements"
          items={analysis.nonFunctionalRequirements}
          editable={editable}
          onChange={(val) => updateField('nonFunctionalRequirements', val)}
        />
        <ListField
          label="Security Requirements"
          items={analysis.securityRequirements}
          editable={editable}
          onChange={(val) => updateField('securityRequirements', val)}
        />
        <ListField
          label="Performance Requirements"
          items={analysis.performanceRequirements}
          editable={editable}
          onChange={(val) => updateField('performanceRequirements', val)}
        />
        <ListField
          label="Third-Party Integrations"
          items={analysis.thirdPartyIntegrations}
          editable={editable}
          onChange={(val) => updateField('thirdPartyIntegrations', val)}
        />
        <ListField
          label="Assumptions Made"
          items={analysis.assumptions}
          editable={editable}
          onChange={(val) => updateField('assumptions', val)}
        />
      </div>

      {/* Missing / Ambiguous Requirements */}
      {Array.isArray(analysis.missingOrAmbiguousRequirements) &&
        analysis.missingOrAmbiguousRequirements.length > 0 && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
            <h4 className="text-sm font-semibold text-amber-300 flex items-center gap-2 mb-2">
              <AlertCircle size={16} />
              Optional / Ambiguous Details (Non-Blocking)
            </h4>
            <ul className="space-y-1 text-xs text-slate-300">
              {analysis.missingOrAmbiguousRequirements.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>
        )}
    </div>
  );
};

export default RequirementAnalysisPanel;
