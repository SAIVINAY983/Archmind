import React, { useState, useEffect } from 'react';
import { Clock, Loader2, ChevronRight } from 'lucide-react';
import { generateAPI } from '../services/api';

const HistorySidebar = ({ onSelectHistory, refreshTrigger = 0 }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await generateAPI.getHistory();
        setHistory(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to fetch history', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="glass rounded-xl p-6 flex justify-center items-center">
        <Loader2 className="animate-spin text-primary-400" size={24} />
      </div>
    );
  }

  if (history.length === 0) {
    return null;
  }

  return (
    <div className="glass rounded-xl p-6 border border-slate-700/50 hover:border-primary-500/30 transition-colors shadow-lg">
      <h2 className="mb-4 text-lg font-heading font-semibold flex items-center gap-2">
        <Clock size={20} className="text-accent-400" />
        Recent Generations
      </h2>
      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {history.map((item) => (
          <button
            key={item._id}
            onClick={() => onSelectHistory(item)}
            className="w-full text-left p-3 rounded-lg bg-dark-900/50 border border-slate-700/50 hover:border-accent-500/50 hover:bg-accent-500/10 transition-colors flex items-center gap-3 group"
          >
            <div className="flex-1 overflow-hidden">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-slate-200 truncate group-hover:text-white">
                  {item.prompt}
                </p>
                {item.version === '2.0' && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30 shrink-0">
                    v2
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                {item.scores?.overallScore !== undefined && (
                  <span className="text-emerald-400 font-medium">• Score: {item.scores.overallScore}/100</span>
                )}
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-600 group-hover:text-accent-400 transition-colors shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default HistorySidebar;
