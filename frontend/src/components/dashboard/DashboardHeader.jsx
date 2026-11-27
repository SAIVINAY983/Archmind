import React, { useState } from 'react';
import {
  Menu,
  Search,
  Plus,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import ProviderStatusBadge from '../architecture/ProviderStatusBadge';

const DashboardHeader = ({
  activeNav,
  onOpenMobile,
  onNavigate,
  user,
  onLogout,
  aiMetadata,
  searchQuery,
  onSearchChange,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const getNavTitle = (nav) => {
    switch (nav) {
      case 'overview':
        return 'Overview';
      case 'generator':
        return 'Architecture Canvas';
      case 'projects':
        return 'My Projects';
      case 'templates':
        return 'Architecture Templates';
      case 'settings':
        return 'Settings';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="h-16 px-4 sm:px-6 bg-dark-950/80 border-b border-slate-800/80 backdrop-blur-md flex items-center justify-between gap-4 z-30 font-sans">
      {/* Left: Mobile Menu + Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="text-slate-400 hidden sm:inline font-medium">ArchMind</span>
          <span className="text-slate-600 hidden sm:inline">/</span>
          <span className="font-semibold text-slate-100">{getNavTitle(activeNav)}</span>
        </div>
      </div>

      {/* Center: Global Search Input */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search architectures, components, or templates..."
            className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all"
          />
        </div>
      </div>

      {/* Right: Actions, AI Status, User Menu */}
      <div className="flex items-center gap-3">
        {/* Quick New Architecture button */}
        {activeNav !== 'generator' && (
          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-sm transition-all shadow-primary-900/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Design</span>
          </button>
        )}

        {/* AI Provider Status */}
        <div className="hidden xl:block">
          <ProviderStatusBadge aiMetadata={aiMetadata} />
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
            aria-expanded={dropdownOpen}
            aria-label="User Account Menu"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-600 flex items-center justify-center font-bold text-xs text-white">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="text-xs font-medium text-slate-200 hidden sm:inline max-w-[120px] truncate">
              {user?.name || 'Engineer'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-dark-950 border border-slate-800 shadow-2xl p-2 z-40 space-y-1 font-sans text-xs">
                <div className="px-3 py-2 border-b border-slate-800/80">
                  <p className="font-semibold text-slate-200 truncate">{user?.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onNavigate('settings');
                    setDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Workspace Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onNavigate('templates');
                    setDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-primary-400" />
                  <span>Architecture Templates</span>
                </button>

                <div className="pt-1 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
