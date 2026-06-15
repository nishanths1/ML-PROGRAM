import { useState } from 'react';
import {
  Sparkles, Loader2, CheckCircle, XCircle, ChevronDown, ChevronRight,
  Copy, Check, RefreshCw, ArrowRight, AlertCircle, Cpu, Clock
} from 'lucide-react';

interface AIFixResult {
  fixed_code: string;
  explanation: string;
  changes: string[];
  success: boolean;
  used_model: string;
  error_message: string;
}

interface AIFixPanelProps {
  code: string;
  error: string;
  onApplyFix: (fixedCode: string) => void;
  onOpenSettings: () => void;
}

const MODEL_LABELS: Record<string, string> = {
  'gemini-1.5-flash':    '1.5 Flash',
  'gemini-2.0-flash':    '2.0 Flash',
  'gemini-1.5-flash-8b': '1.5 Flash-8B',
  'gemini-1.5-pro':      '1.5 Pro',
};

export default function AIFixPanel({ code, error, onApplyFix, onOpenSettings }: AIFixPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult]       = useState<AIFixResult | null>(null);
  const [showCode, setShowCode]   = useState(true);
  const [applied, setApplied]     = useState(false);
  const [copied, setCopied]       = useState(false);
  const [elapsed, setElapsed]     = useState<number | null>(null);

  const hasApiKey   = !!localStorage.getItem('gemini-api-key');
  const savedModel  = localStorage.getItem('gemini-model') || 'gemini-1.5-flash';
  const modelLabel  = MODEL_LABELS[savedModel] || savedModel;

  const requestFix = async () => {
    const apiKey = localStorage.getItem('gemini-api-key') || '';
    if (!apiKey) { onOpenSettings(); return; }

    setIsLoading(true);
    setResult(null);
    setApplied(false);
    const start = Date.now();

    try {
      const resp = await fetch('http://localhost:8000/ai-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({ code, error, model: savedModel }),
      });
      const data: AIFixResult = await resp.json();
      setElapsed((Date.now() - start) / 1000);
      setResult(data);
    } catch {
      setElapsed((Date.now() - start) / 1000);
      setResult({
        fixed_code: '', explanation: '', changes: [], success: false, used_model: '',
        error_message: 'Could not reach the backend. Is the FastAPI server running on port 8000?',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const applyFix = () => {
    if (result?.fixed_code) { onApplyFix(result.fixed_code); setApplied(true); }
  };

  const copyFix = () => {
    if (result?.fixed_code) {
      navigator.clipboard.writeText(result.fixed_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-violet-200 dark:border-violet-800/60 overflow-hidden shadow-sm">

      {/* ── Header bar ── */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/40 dark:to-purple-950/40 border-b border-violet-200 dark:border-violet-800/60">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm flex-shrink-0">
            <Sparkles size={13} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-violet-900 dark:text-violet-200 truncate">AI Error Correction</span>
          <span className="hidden sm:flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/50 px-1.5 py-0.5 rounded-full flex-shrink-0">
            <Cpu size={10} /> {modelLabel}
          </span>
          {!hasApiKey && (
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 hover:underline flex-shrink-0"
            >
              <AlertCircle size={11} /> Set API key
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onOpenSettings}
            className="hidden sm:flex p-1.5 rounded hover:bg-violet-100 dark:hover:bg-violet-900/40 text-violet-500 dark:text-violet-400 transition-colors"
            title="AI Settings"
          >
            <Cpu size={14} />
          </button>
          <button
            onClick={requestFix}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 disabled:opacity-60 text-white transition-all shadow-sm"
          >
            {isLoading
              ? <><Loader2 size={12} className="animate-spin" /> Analyzing…</>
              : result
                ? <><RefreshCw size={12} /> Re-analyze</>
                : <><Sparkles size={12} /> Fix with AI</>}
          </button>
        </div>
      </div>

      {/* ── Loading ── */}
      {isLoading && (
        <div className="px-4 py-8 flex flex-col items-center gap-3 bg-white dark:bg-[#0d1117]">
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gemini <span className="font-medium text-violet-600 dark:text-violet-400">{modelLabel}</span> is reading your error…
          </p>
        </div>
      )}

      {/* ── Result ── */}
      {!isLoading && result && (
        <div className="bg-white dark:bg-[#0d1117]">
          {result.success ? (
            <>
              {/* Meta row */}
              <div className="flex items-center gap-3 px-4 py-2 bg-green-50 dark:bg-green-950/20 border-b border-green-100 dark:border-green-900/30 text-xs text-green-700 dark:text-green-400">
                <CheckCircle size={13} />
                <span>Fix ready</span>
                {result.used_model && (
                  <span className="flex items-center gap-1 opacity-70">
                    via <Cpu size={10} /> {MODEL_LABELS[result.used_model] || result.used_model}
                  </span>
                )}
                {elapsed !== null && (
                  <span className="flex items-center gap-1 ml-auto opacity-60">
                    <Clock size={10} /> {elapsed.toFixed(1)}s
                  </span>
                )}
              </div>

              {/* Explanation */}
              <div className="px-4 py-4 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">What went wrong</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{result.explanation}</p>
              </div>

              {/* Changes */}
              {result.changes.length > 0 && (
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Changes Made</p>
                  <ul className="space-y-1.5">
                    {result.changes.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <ArrowRight size={13} className="text-violet-500 flex-shrink-0 mt-0.5" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Fixed code collapsible */}
              <div className="border-b border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setShowCode(!showCode)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    {showCode ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    Fixed Code Preview
                  </span>
                  <span className="font-normal text-slate-400">{result.fixed_code.split('\n').length} lines</span>
                </button>
                {showCode && (
                  <pre className="px-4 pb-4 pt-1 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto bg-slate-50 dark:bg-[#161b22]">
                    {result.fixed_code}
                  </pre>
                )}
              </div>

              {/* Actions */}
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <button
                  onClick={copyFix}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {copied ? <><Check size={13} className="text-green-500" /> Copied!</> : <><Copy size={13} /> Copy code</>}
                </button>
                <button
                  onClick={applyFix}
                  disabled={applied}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-60 text-white transition-all shadow-sm"
                >
                  {applied
                    ? <><CheckCircle size={13} /> Applied to editor!</>
                    : <>Apply Fix to Editor →</>}
                </button>
              </div>
            </>
          ) : (
            /* ── Error state ── */
            <div className="px-4 py-5">
              <div className="flex items-start gap-3">
                <XCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">AI Fix Failed</p>
                  <pre className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed font-sans">{result.error_message}</pre>
                  {(result.error_message.includes('API key') || result.error_message.includes('Settings')) && (
                    <button onClick={onOpenSettings} className="mt-2 text-xs text-violet-600 dark:text-violet-400 hover:underline">
                      → Open AI Settings
                    </button>
                  )}
                  {result.error_message.includes('Quota') && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Tip: Switch to <strong>Gemini 1.5 Flash</strong> in Settings — it has the highest free quota.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Idle (no request yet) ── */}
      {!isLoading && !result && (
        <div className="px-4 py-5 bg-white dark:bg-[#0d1117]">
          <p className="text-sm text-center text-slate-500 dark:text-slate-400">
            Click{' '}
            <strong className="text-violet-600 dark:text-violet-400">Fix with AI</strong>
            {' '}to let Gemini {modelLabel} diagnose your error and suggest a corrected version.
          </p>
        </div>
      )}
    </div>
  );
}
