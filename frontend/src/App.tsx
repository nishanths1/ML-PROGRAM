import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play, Download, Upload, Trash2, Sun, Moon, Save, Copy, Check,
  Clock, ChevronRight, ChevronLeft, Terminal, BarChart2, AlertTriangle,
  FileCode, X, Loader2, Settings
} from 'lucide-react';
import CodeEditor from './components/CodeEditor';
import OutputPanel from './components/OutputPanel';
import Sidebar from './components/Sidebar';
import SettingsModal from './components/SettingsModal';
import type { ExecutionResult, HistoryEntry, Snippet } from './types';
import { SAMPLE_SNIPPETS } from './samples';

function App() {
  const [code, setCode] = useState<string>(SAMPLE_SNIPPETS[0].code);
  const [output, setOutput] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [snippets, setSnippets] = useState<Snippet[]>(SAMPLE_SNIPPETS);
  const [activeTab, setActiveTab] = useState<'output' | 'errors' | 'plots'>('output');
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [currentFileName, setCurrentFileName] = useState('main.py');
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  useEffect(() => {
    const saved = localStorage.getItem('py-runner-history');
    if (saved) setHistory(JSON.parse(saved));
    const savedSnippets = localStorage.getItem('py-runner-snippets');
    if (savedSnippets) setSnippets(JSON.parse(savedSnippets));
  }, []);

  const runCode = async () => {
    if (!code.trim()) return;
    setIsRunning(true);
    setOutput(null);
    const startTime = Date.now();

    try {
      const response = await fetch('http://localhost:8000/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data: ExecutionResult = await response.json();
      const elapsed = (Date.now() - startTime) / 1000;
      setExecutionTime(elapsed);
      setOutput(data);

      // Pick the best default tab
      if (data.stderr && !data.stdout) setActiveTab('errors');
      else if (data.images?.length) setActiveTab('plots');
      else setActiveTab('output');

      // Save to history
      const entry: HistoryEntry = {
        id: Date.now().toString(),
        code,
        result: data,
        timestamp: new Date().toISOString(),
        executionTime: elapsed,
      };
      const newHistory = [entry, ...history].slice(0, 20);
      setHistory(newHistory);
      localStorage.setItem('py-runner-history', JSON.stringify(newHistory));
    } catch {
      const elapsed = (Date.now() - startTime) / 1000;
      setExecutionTime(elapsed);
      setOutput({ stdout: '', stderr: '⚠️ Cannot connect to backend.\n\nMake sure the FastAPI server is running:\n  cd backend\n  .\\venv\\Scripts\\activate\n  uvicorn main:app --reload', images: [], success: false });
      setActiveTab('errors');
    } finally {
      setIsRunning(false);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
    }
  }, [code]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const clearOutput = () => {
    setOutput(null);
    setExecutionTime(null);
  };

  const copyOutput = () => {
    const text = output?.stdout || '';
    navigator.clipboard.writeText(text).then(() => {
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    });
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const uploadCode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCurrentFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setCode(ev.target?.result as string);
    reader.readAsText(file);
  };

  const saveSnippet = () => {
    const name = window.prompt('Enter a name for this snippet:', 'My Snippet');
    if (!name) return;
    const newSnippet: Snippet = { id: Date.now().toString(), name, code, icon: '📄' };
    const updated = [...snippets, newSnippet];
    setSnippets(updated);
    localStorage.setItem('py-runner-snippets', JSON.stringify(updated));
  };

  const hasErrors = !!(output?.stderr);
  const hasPlots = !!(output?.images?.length);
  const hasOutput = !!(output?.stdout);

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 dark:bg-[#0d1117] text-slate-900 dark:text-slate-50 transition-colors duration-200 overflow-hidden">
      {/* ── Header ── */}
      <header className="h-14 flex-shrink-0 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 bg-white dark:bg-[#161b22] z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
              Py
            </div>
            <div>
              <span className="font-semibold text-base leading-tight">Python Code Runner</span>
              <div className="text-xs text-slate-500 dark:text-slate-400 leading-tight">{currentFileName}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {executionTime !== null && (
            <span className="hidden sm:flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
              <Clock size={12} /> {executionTime.toFixed(2)}s
            </span>
          )}
          <input ref={fileInputRef} type="file" accept=".py" className="hidden" onChange={uploadCode} />
          <button onClick={() => fileInputRef.current?.click()} className="hidden sm:flex p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="Upload .py file">
            <Upload size={18} />
          </button>
          <button onClick={downloadCode} className="hidden sm:flex p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="Download .py file">
            <Download size={18} />
          </button>
          <button onClick={saveSnippet} className="hidden sm:flex p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="Save as snippet">
            <Save size={18} />
          </button>
          <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-green-700 disabled:to-emerald-800 disabled:opacity-60 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-sm hover:shadow-md"
          >
            {isRunning ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
            Run{' '}
            <span className="hidden sm:inline text-xs opacity-70">Ctrl+Enter</span>
          </button>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors ml-1">
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={() => setSettingsOpen(true)} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="AI Settings">
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* Settings Modal */}
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        {sidebarOpen && (
          <Sidebar
            snippets={snippets}
            history={history}
            onSelectSnippet={(s) => { setCode(s.code); setCurrentFileName(s.name + '.py'); }}
            onSelectHistory={(h) => { setCode(h.code); setOutput(h.result); setExecutionTime(h.executionTime); }}
            onDeleteHistory={(id) => {
              const updated = history.filter(h => h.id !== id);
              setHistory(updated);
              localStorage.setItem('py-runner-history', JSON.stringify(updated));
            }}
            onDeleteSnippet={(id) => {
              const updated = snippets.filter(s => s.id !== id);
              setSnippets(updated);
              localStorage.setItem('py-runner-snippets', JSON.stringify(updated));
            }}
          />
        )}

        {/* ── Editor Panel ── */}
        <div className="flex flex-col flex-1 border-r border-slate-200 dark:border-slate-800 min-w-0">
          <div className="h-10 flex-shrink-0 bg-slate-50 dark:bg-[#161b22] flex items-center px-4 justify-between border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FileCode size={14} className="text-blue-500" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{currentFileName}</span>
            </div>
            <button onClick={() => { setCode(''); setCurrentFileName('main.py'); }} className="p-1 rounded hover:text-red-500 text-slate-400 transition-colors" title="Clear editor">
              <Trash2 size={14} />
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <CodeEditor code={code} setCode={setCode} isDarkMode={isDarkMode} />
          </div>
        </div>

        {/* ── Output Panel ── */}
        <div className="flex flex-col w-[45%] min-w-[300px] bg-white dark:bg-[#0d1117]">
          {/* Output tabs */}
          <div className="h-10 flex-shrink-0 bg-slate-50 dark:bg-[#161b22] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-2">
            <div className="flex items-center gap-1">
              <TabButton icon={<Terminal size={13} />} label="Output" active={activeTab === 'output'} onClick={() => setActiveTab('output')} dot={hasOutput} dotColor="text-green-500" />
              <TabButton icon={<AlertTriangle size={13} />} label="Errors" active={activeTab === 'errors'} onClick={() => setActiveTab('errors')} dot={hasErrors} dotColor="text-red-500" />
              <TabButton icon={<BarChart2 size={13} />} label={`Plots${hasPlots ? ` (${output?.images.length})` : ''}`} active={activeTab === 'plots'} onClick={() => setActiveTab('plots')} dot={hasPlots} dotColor="text-violet-500" />
            </div>
            <div className="flex items-center gap-1">
              {output && (
                <>
                  <button onClick={copyOutput} className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors" title="Copy output">
                    {copyState === 'copied' ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                  </button>
                  <button onClick={clearOutput} className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors" title="Clear output">
                    <X size={14} />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <OutputPanel
              output={output}
              isRunning={isRunning}
              activeTab={activeTab}
              onApplyFix={(fixedCode) => { setCode(fixedCode); setActiveTab('output'); }}
              onOpenSettings={() => setSettingsOpen(true)}
              currentCode={code}
            />
          </div>
          {/* Status bar */}
          {output && (
            <div className={`h-7 flex-shrink-0 flex items-center gap-3 px-3 text-xs border-t ${output.success ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400'}`}>
              <span className={`inline-flex w-2 h-2 rounded-full ${output.success ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span>{output.success ? 'Execution successful' : 'Execution failed'}</span>
              {executionTime !== null && <span className="opacity-70">· {executionTime.toFixed(3)}s</span>}
              {hasPlots && <span className="opacity-70">· {output.images.length} plot{output.images.length > 1 ? 's' : ''}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface TabButtonProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  dot?: boolean;
  dotColor?: string;
}

function TabButton({ icon, label, active, onClick, dot, dotColor }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${active ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
    >
      {icon}
      {label}
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor} bg-current`}></span>}
    </button>
  );
}

export default App;
