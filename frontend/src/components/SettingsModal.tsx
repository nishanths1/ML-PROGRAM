import { useState, useEffect } from 'react';
import { X, Key, ExternalLink, Eye, EyeOff, CheckCircle, Cpu } from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
}

const MODELS = [
  { id: 'gemini-1.5-flash',      label: 'Gemini 1.5 Flash',      note: 'Recommended · highest free quota' },
  { id: 'gemini-2.0-flash',      label: 'Gemini 2.0 Flash',      note: 'Fast · lower free quota' },
  { id: 'gemini-1.5-flash-8b',   label: 'Gemini 1.5 Flash-8B',   note: 'Lightest · good for simple fixes' },
  { id: 'gemini-1.5-pro',        label: 'Gemini 1.5 Pro',        note: 'Most capable · lowest free quota' },
];

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const [apiKey, setApiKey]   = useState('');
  const [model, setModel]     = useState('gemini-1.5-flash');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved]     = useState(false);

  useEffect(() => {
    setApiKey(localStorage.getItem('gemini-api-key') || '');
    setModel(localStorage.getItem('gemini-model') || 'gemini-1.5-flash');
  }, []);

  const handleSave = () => {
    localStorage.setItem('gemini-api-key', apiKey.trim());
    localStorage.setItem('gemini-model', model);
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 900);
  };

  const maskedKey = apiKey
    ? apiKey.slice(0, 6) + '••••••••••••' + apiKey.slice(-4)
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md bg-white dark:bg-[#1c2333] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
              <Key size={16} className="text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">AI Settings</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Configure Gemini for error correction</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="px-6 py-5 space-y-6">

          {/* Info banner */}
          <div className="bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/50 rounded-lg p-3 text-sm">
            <p className="text-violet-800 dark:text-violet-300 font-medium mb-1">🤖 AI Error Correction</p>
            <p className="text-violet-700 dark:text-violet-400 text-xs leading-relaxed">
              When code fails, Gemini reads the traceback and suggests a corrected version.
              Your API key is stored only in your browser — never sent to third-party servers.
            </p>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
              Gemini API Key <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy…"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 pr-10 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {apiKey && (
              <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">{maskedKey}</p>
            )}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1"
            >
              <ExternalLink size={12} />
              Get a free Gemini API key from Google AI Studio
            </a>
          </div>

          {/* Model selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Cpu size={14} className="text-slate-400" />
              Preferred Model
            </label>
            <div className="space-y-2">
              {MODELS.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    model === m.id
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="model"
                    value={m.id}
                    checked={model === m.id}
                    onChange={() => setModel(m.id)}
                    className="accent-violet-600"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${model === m.id ? 'text-violet-900 dark:text-violet-200' : 'text-slate-700 dark:text-slate-300'}`}>
                      {m.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.note}</p>
                  </div>
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              💡 If quota is exceeded, the app automatically tries the next model.
            </p>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!apiKey.trim()}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-all shadow-sm"
          >
            {saved ? <><CheckCircle size={15} /> Saved!</> : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
