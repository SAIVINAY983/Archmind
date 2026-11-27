import React, { useState } from 'react';
import {
  FolderGit2,
  Search,
  Clock,
  Award,
  ChevronRight,
  Cpu,
  Layers,
  ArrowRight,
} from 'lucide-react';

const ProjectsView = ({ history = [], onSelectProject, onNavigate }) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const filteredHistory = history
    .filter((item) =>
      item.prompt?.toLowerCase().includes(filterQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'score') {
        const scoreA = a.scores?.overallScore || 0;
        const scoreB = b.scores?.overallScore || 0;
        return scoreB - scoreA;
      }
      return 0;
    });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 font-sans max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading text-white">My Projects</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse and reopen your saved architectures, diagrams, and engineering specifications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('generator')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-primary-600 hover:bg-primary-500 transition-colors shrink-0"
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>New Architecture</span>
        </button>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-dark-950/70 border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end text-xs">
          <span className="text-slate-400">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-primary-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="score">Highest Score</option>
          </select>
        </div>
      </div>

      {/* Projects List */}
      {filteredHistory.length === 0 ? (
        <div className="p-12 rounded-2xl bg-dark-950/40 border border-slate-800 text-center space-y-3">
          <FolderGit2 className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">
            {filterQuery ? 'No matching projects found' : 'No projects yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {filterQuery
              ? 'Try adjusting your search query or clear the filter.'
              : 'Create an architecture in the Studio to start your project history.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHistory.map((item) => (
            <div
              key={item._id}
              onClick={() => onSelectProject(item)}
              className="p-5 rounded-2xl bg-dark-950/80 border border-slate-800 hover:border-primary-500/40 hover:bg-slate-900/40 transition-all cursor-pointer flex flex-col justify-between group space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  {item.scores?.overallScore !== undefined && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Score: {item.scores.overallScore}/100
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-slate-100 group-hover:text-primary-300 transition-colors line-clamp-3 leading-relaxed">
                  {item.prompt}
                </h3>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                <span className="text-[11px] font-mono text-slate-500">
                  {item.architecture?.hld?.components?.length
                    ? `${item.architecture.hld.components.length} Components`
                    : 'Interactive Graph'}
                </span>
                <span className="inline-flex items-center gap-1 text-primary-400 group-hover:translate-x-1 transition-transform font-medium">
                  Open in Canvas
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsView;
