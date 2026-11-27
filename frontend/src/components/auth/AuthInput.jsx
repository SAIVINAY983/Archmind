import React from 'react';

const AuthInput = ({
  id,
  name,
  type = 'text',
  label,
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  icon: Icon,
  error,
  disabled = false,
  helperText,
}) => {
  return (
    <div className="space-y-1.5 font-sans">
      <div className="flex justify-between items-center">
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          {label} {required && <span className="text-primary-400">*</span>}
        </label>
      </div>

      <div className="relative group">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 group-focus-within:text-primary-400 transition-colors">
            <Icon className="w-4 h-4" />
          </div>
        )}

        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          disabled={disabled}
          className={`w-full rounded-xl bg-slate-900/90 text-sm text-slate-100 placeholder-slate-500 transition-all duration-200 outline-none border ${
            Icon ? 'pl-10' : 'pl-3.5'
          } pr-3.5 py-3 ${
            error
              ? 'border-rose-500/60 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
              : 'border-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 hover:border-slate-700'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
        />
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-xs text-rose-400 mt-1 pl-1">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-xs text-slate-400 mt-1 pl-1">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default AuthInput;
