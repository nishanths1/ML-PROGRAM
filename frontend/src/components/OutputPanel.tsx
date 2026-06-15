import { useState } from 'react';
import { Download } from 'lucide-react';
import type { ExecutionResult } from '../types';
import AIFixPanel from './AIFixPanel';

interface OutputPanelProps {
  output: ExecutionResult | null;
  isRunning: boolean;
  activeTab: 'output' | 'errors' | 'plots';
  onApplyFix: (fixedCode: string) => void;
  onOpenSettings: () => void;
  currentCode: string;
}

export default function OutputPanel({ output, isRunning, activeTab, onApplyFix, onOpenSettings, currentCode }: OutputPanelProps) {
  const [downloadedIndex, setDownloadedIndex] = useState<number | null>(null);

  const downloadImage = (base64: string, index: number) => {
    const a = document.createElement('a');
    a.href = `data:image/png;base64,${base64}`;
    a.download = `plot_${index + 1}.png`;
    a.click();
    setDownloadedIndex(index);
    setTimeout(() => setDownloadedIndex(null), 2000);
  };

  if (isRunning) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-500 dark:text-slate-400 p-8">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-slate-200 dark:border-slate-700 border-t-blue-500 animate-spin"></div>
        </div>
        <div className="text-center">
          <p className="font-medium text-slate-700 dark:text-slate-300">Executing code…</p>
          <p className="text-sm mt-1">This may take a moment</p>
        </div>
      </div>
    );
  }

  if (!output) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400 dark:text-slate-600 p-8">
        <div className="text-5xl opacity-40">▶</div>
        <div className="text-center">
          <p className="font-medium text-slate-500 dark:text-slate-400">No output yet</p>
          <p className="text-sm mt-1">
            Press{' '}
            <kbd className="font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded text-xs border border-slate-200 dark:border-slate-700">
              Ctrl+Enter
            </kbd>{' '}
            or click <strong>Run</strong>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 font-mono text-sm">

      {/* ── Output Tab ── */}
      {activeTab === 'output' && (
        <div>
          {output.stdout ? (
            <pre className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
              {output.stdout}
            </pre>
          ) : (
            <p className="text-slate-400 dark:text-slate-500 italic font-sans">No console output</p>
          )}
        </div>
      )}

      {/* ── Errors Tab ── */}
      {activeTab === 'errors' && (
        <div>
          {output.stderr ? (
            <>
              {/* Error traceback */}
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-lg p-3 mb-1">
                <pre className="text-red-600 dark:text-red-400 whitespace-pre-wrap leading-relaxed text-xs">
                  {output.stderr}
                </pre>
              </div>

              {/* AI Fix Panel */}
              <AIFixPanel
                code={currentCode}
                error={output.stderr}
                onApplyFix={onApplyFix}
                onOpenSettings={onOpenSettings}
              />
            </>
          ) : (
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-sans">
              <span className="text-xl">✓</span>
              <p>No errors — execution was clean!</p>
            </div>
          )}
        </div>
      )}

      {/* ── Plots Tab ── */}
      {activeTab === 'plots' && (
        <div>
          {output.images && output.images.length > 0 ? (
            <div className="flex flex-col gap-6">
              {output.images.map((imgBase64, idx) => (
                <div key={idx} className="group relative">
                  <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => downloadImage(imgBase64, idx)}
                      className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 p-1.5 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1 text-xs font-sans"
                    >
                      <Download size={12} />
                      {downloadedIndex === idx ? 'Saved!' : 'PNG'}
                    </button>
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                    <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 font-sans">
                      Figure {idx + 1}
                    </div>
                    <div className="p-3">
                      <img
                        src={`data:image/png;base64,${imgBase64}`}
                        alt={`Generated Plot ${idx + 1}`}
                        className="max-w-full rounded"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500 font-sans py-8">
              <span className="text-4xl">📊</span>
              <p className="text-sm">No plots generated</p>
              <p className="text-xs">
                Use <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">plt.show()</code> to render figures
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
