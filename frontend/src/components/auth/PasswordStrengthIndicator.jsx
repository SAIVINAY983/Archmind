import React from 'react';
import { Check, X } from 'lucide-react';

const PasswordStrengthIndicator = ({ password = '' }) => {
  if (!password) return null;

  const rules = [
    { label: 'At least 6 characters', valid: password.length >= 6 },
    { label: 'Contains letters & numbers', valid: /[A-Za-z]/.test(password) && /\d/.test(password) },
    { label: 'Contains special symbol or mixed case', valid: /[^A-Za-z0-9]/.test(password) || (/[a-z]/.test(password) && /[A-Z]/.test(password)) },
  ];

  const score = rules.filter((r) => r.valid).length;

  const getStrengthInfo = () => {
    if (score === 1) return { text: 'Weak', color: 'bg-rose-500', width: 'w-1/3' };
    if (score === 2) return { text: 'Fair', color: 'bg-amber-500', width: 'w-2/3' };
    if (score === 3) return { text: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
    return { text: 'Very Weak', color: 'bg-slate-600', width: 'w-1/12' };
  };

  const { text, color, width } = getStrengthInfo();

  return (
    <div className="space-y-2 pt-1 font-sans text-xs">
      <div className="flex justify-between items-center text-slate-400">
        <span>Password strength:</span>
        <span className="font-medium text-slate-200">{text}</span>
      </div>

      {/* Progress track */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} ${width} transition-all duration-300 rounded-full`} />
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-slate-400">
        {rules.map((rule, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            {rule.valid ? (
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            )}
            <span className={rule.valid ? 'text-slate-300' : 'text-slate-500'}>
              {rule.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
