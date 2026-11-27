import React from 'react';
import { Loader2 } from 'lucide-react';

const AuthButton = ({
  children,
  loading = false,
  loadingText = 'Processing...',
  disabled = false,
  type = 'submit',
  className = '',
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`w-full relative inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 via-primary-500 to-accent-600 hover:from-primary-500 hover:to-accent-500 active:scale-[0.99] shadow-lg shadow-primary-900/30 hover:shadow-primary-900/50 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none font-sans overflow-hidden group ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-white/90" />
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {children}
        </>
      )}
    </button>
  );
};

export default AuthButton;
