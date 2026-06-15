import { useState } from 'react';
import { BookOpen, Clock, Trash2, ChevronDown, ChevronRight, Code } from 'lucide-react';
import type { Snippet, HistoryEntry } from '../types';

interface SidebarProps {
  snippets: Snippet[];
  history: HistoryEntry[];
  onSelectSnippet: (s: Snippet) => void;
  onSelectHistory: (h: HistoryEntry) => void;
  onDeleteHistory: (id: string) => void;
  onDeleteSnippet: (id: string) => void;
}

export default function Sidebar({
  snippets, history,
  onSelectSnippet, onSelectHistory,
  onDeleteHistory, onDeleteSnippet,
}: SidebarProps) {
  const [snippetsOpen, setSnippetsOpen] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(true);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString();
  };

  return (
    <aside className="w-60 flex-shrink-0 bg-white dark:bg-[#161b22] border-r border-slate-200 dark:border-slate-800 flex flex-col overflow-y-auto">
      {/* Snippets Section */}
      <div>
        <button
          onClick={() => setSnippetsOpen(!snippetsOpen)}
          className="w-full flex items-center gap-2 px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          {snippetsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          <BookOpen size={12} />
          Snippets
        </button>

        {snippetsOpen && (
          <ul className="pb-2">
            {snippets.map((s) => (
              <li key={s.id} className="group flex items-center gap-1 px-2 mx-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <button
                  onClick={() => onSelectSnippet(s)}
                  className="flex-1 flex items-center gap-2 py-2 text-left text-sm text-slate-700 dark:text-slate-300 truncate"
                >
                  <span className="text-base leading-none">{s.icon}</span>
                  <span className="truncate">{s.name}</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteSnippet(s.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-500 text-slate-400 transition-all"
                >
                  <Trash2 size={11} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800" />

      {/* History Section */}
      <div>
        <button
          onClick={() => setHistoryOpen(!historyOpen)}
          className="w-full flex items-center gap-2 px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          {historyOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          <Clock size={12} />
          History
        </button>

        {historyOpen && (
          <ul className="pb-2">
            {history.length === 0 && (
              <li className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500 italic">No history yet</li>
            )}
            {history.map((h) => (
              <li key={h.id} className="group flex items-center gap-1 px-2 mx-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <button
                  onClick={() => onSelectHistory(h)}
                  className="flex-1 py-2 text-left truncate"
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Code size={11} className="flex-shrink-0 text-slate-400" />
                    <span className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${h.result.success ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(h.timestamp)} {formatTime(h.timestamp)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate font-mono">
                    {h.code.trim().split('\n')[0].substring(0, 35)}
                  </div>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteHistory(h.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-500 text-slate-400 transition-all"
                >
                  <Trash2 size={11} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
