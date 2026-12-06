import { useState, useEffect } from 'react';
import {
  X,
  Settings,
  RefreshCw,
  Shield,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';

export default function SettingsModal({
  onClose,
  settings,
  onSaveSettings,
  onResetDefaults,
  serverStatus,
  onRefreshStatus,
  onReplayTour,
  onEraseAllLocalData,
}) {
  const [draft, setDraft] = useState(settings);
  const [checking, setChecking] = useState(false);
  const [erasedMsg, setErasedMsg] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCheckServer = async () => {
    setChecking(true);
    await onRefreshStatus(draft.endpoint);
    setChecking(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings({
      ...draft,
      endpoint: draft.endpoint.trim() || '/api/analyze',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="cyber-surface max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-emerald-400 ring-1 ring-white/10">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h3 id="settings-modal-title" className="text-lg font-bold text-white">
                API &amp; Shield Settings
              </h3>
              <p className="text-xs text-slate-400">
                Configure serverless AI mode and your trusted family contact.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Serverless Status Box */}
        <div className="mb-5 rounded-xl border border-white/10 bg-[#080d0c] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {serverStatus?.configured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-400" />
              )}
              <span className="text-xs font-semibold text-slate-200">
                {serverStatus?.configured
                  ? 'Serverless Gemini API is configured and ready'
                  : serverStatus?.reachable
                    ? 'Server reachable, but GEMINI_API_KEY is not set'
                    : 'Server endpoint not reachable'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckServer}
              disabled={checking}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${checking ? 'animate-spin' : ''}`} />
              <span>Test Connection</span>
            </button>
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>
              For security, secret API keys are never stored in browser code. Set{' '}
              <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-emerald-300">
                GEMINI_API_KEY
              </code>{' '}
              in <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-emerald-300">.env.local</code> (local) or your hosting provider&apos;s Environment Variables.
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Analysis Mode */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Analysis Mode
            </label>
            <div className="space-y-2">
              {[
                {
                  value: 'auto',
                  title: 'Auto (Recommended)',
                  desc: 'Uses Gemini AI via serverless API when configured; falls back to Offline Rule-Based Shield automatically.',
                },
                {
                  value: 'gemini',
                  title: 'Gemini AI Only',
                  desc: 'Always calls the serverless Gemini endpoint and shows an error if unavailable.',
                },
                {
                  value: 'offline',
                  title: 'Offline Rule-Based Shield Only',
                  desc: 'Runs 100% locally in your browser with zero network calls.',
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    draft.mode === option.value
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                  }`}
                >
                  <input
                    type="radio"
                    name="analysis-mode"
                    value={option.value}
                    checked={draft.mode === option.value}
                    onChange={(e) => setDraft({ ...draft, mode: e.target.value })}
                    className="mt-0.5 accent-emerald-500"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-white">
                      {option.title}
                    </span>
                    <span className="block text-xs text-slate-400">
                      {option.desc}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Endpoint & Model */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="endpoint-input"
                className="mb-1 block text-xs font-semibold text-slate-300"
              >
                Serverless Endpoint URL
              </label>
              <input
                id="endpoint-input"
                type="text"
                value={draft.endpoint}
                onChange={(e) => setDraft({ ...draft, endpoint: e.target.value })}
                placeholder="/api/analyze"
                className="w-full rounded-xl border border-white/15 bg-[#070b0a] px-3 py-2 text-sm text-white focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="model-select"
                className="mb-1 block text-xs font-semibold text-slate-300"
              >
                Gemini Model
              </label>
              <select
                id="model-select"
                value={draft.model}
                onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070b0a] px-3 py-2 text-sm text-white focus:border-emerald-500/60 focus:outline-none"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash (Fast)</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro (Deep)</option>
              </select>
            </div>
          </div>

          {/* Trusted Family Contact */}
          <div className="rounded-xl border border-white/10 bg-[#080d0c] p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-300">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              <span>Trusted Family Contact (Optional)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="family-name"
                  className="mb-1 block text-xs font-medium text-slate-400"
                >
                  Name (e.g. Rohan, Mom)
                </label>
                <input
                  id="family-name"
                  type="text"
                  value={draft.familyContact?.name || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      familyContact: {
                        ...draft.familyContact,
                        name: e.target.value,
                      },
                    })
                  }
                  placeholder="Trusted person's name"
                  className="w-full rounded-xl border border-white/15 bg-[#070b0a] px-3 py-2 text-sm text-white focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="family-phone"
                  className="mb-1 block text-xs font-medium text-slate-400"
                >
                  WhatsApp / Phone (with country code)
                </label>
                <input
                  id="family-phone"
                  type="tel"
                  value={draft.familyContact?.phone || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      familyContact: {
                        ...draft.familyContact,
                        phone: e.target.value,
                      },
                    })
                  }
                  placeholder="+9198XXXXXXXX"
                  className="w-full rounded-xl border border-white/15 bg-[#070b0a] px-3 py-2 text-sm text-white focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const defaults = onResetDefaults();
                  setDraft(defaults);
                }}
                className="rounded-xl border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Reset Defaults
              </button>
              {onEraseAllLocalData && (
                <button
                  type="button"
                  onClick={() => {
                    onEraseAllLocalData();
                    setDraft(onResetDefaults());
                    setErasedMsg('All local scan history, family tokens, and saved contacts deleted from this browser.');
                  }}
                  className="rounded-xl border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-3.5 py-2 text-xs font-semibold text-[#FF7875] transition hover:bg-[#FF4D4F] hover:text-white"
                >
                  Delete Local Data
                </button>
              )}
              {onReplayTour && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReplayTour();
                  }}
                  className="rounded-xl border border-[#2E7BFF]/40 bg-[#2E7BFF]/10 px-3.5 py-2 text-xs font-semibold text-[#5496FF] transition hover:bg-[#2E7BFF]/20"
                >
                  Replay Product Tour
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2E7BFF] px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#5496FF]"
              >
                Save Settings
              </button>
            </div>
          </div>
          {erasedMsg && (
            <p role="status" className="text-xs font-semibold text-[#4ADE80]">
              {erasedMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
