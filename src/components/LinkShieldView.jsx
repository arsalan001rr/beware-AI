import { useState } from 'react';
import {
  Link2,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  SearchCheck,
  Lock,
  Unlock,
} from 'lucide-react';
import { analyzeLink, SAMPLE_LINKS } from '../utils/linkAnalyzer.js';

export default function LinkShieldView() {
  const [urlInput, setUrlInput] = useState('');
  const [linkResult, setLinkResult] = useState(null);

  const handleAnalyze = (e) => {
    e?.preventDefault();
    if (!urlInput.trim()) return;
    setLinkResult(analyzeLink(urlInput));
  };

  const handleSelectSample = (sample) => {
    setUrlInput(sample.url);
    setLinkResult(analyzeLink(sample.url));
  };

  return (
    <div className="space-y-6">
      <section className="cyber-surface w-full rounded-2xl p-4 shadow-xl sm:p-6">
        <div className="mb-4">
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            <Link2 className="h-3.5 w-3.5" />
            <span>Link Shield • Safe URL Inspector</span>
          </div>
          <h2 className="text-lg font-bold text-white sm:text-xl">
            Check a suspicious link without opening it
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Paste any link from SMS, WhatsApp, or email. Link Shield inspects it locally in your browser—we never open the link or send private URLs externally.
          </p>
        </div>

        {/* Sample Links */}
        <div className="mb-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Try a sample suspicious link:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SAMPLE_LINKS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className="flex flex-col items-start rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-left transition hover:border-teal-500/40 hover:bg-white/[0.06]"
              >
                <span className="text-xs font-bold text-white">{sample.label}</span>
                <span className="mt-1 w-full truncate font-mono text-[11px] text-teal-300">
                  {sample.url}
                </span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste suspicious URL here (e.g. http://sbi-kyc-verify-india.top/login)"
            aria-label="Suspicious URL input"
            className="flex-1 rounded-xl border border-white/10 bg-[#060b14] px-4 py-3 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-teal-500/60 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
          <button
            type="submit"
            disabled={!urlInput.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500"
          >
            <SearchCheck className="h-4 w-4" />
            <span>Inspect Link</span>
          </button>
        </form>

        <p className="mt-3 text-xs text-slate-400">
          <strong>Important:</strong> HTTPS only means the connection is encrypted—scammers also use HTTPS on fake websites.
        </p>
      </section>

      {linkResult && (
        <section className="cyber-surface w-full rounded-2xl p-4 shadow-xl sm:p-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                {linkResult.riskLevel === 'HIGH' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500 px-2.5 py-1 text-xs font-bold text-white">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {linkResult.riskCategory}
                  </span>
                ) : linkResult.riskLevel === 'MEDIUM' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-bold text-slate-950">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {linkResult.riskCategory}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-2.5 py-1 text-xs font-bold text-slate-950">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {linkResult.riskCategory}
                  </span>
                )}

                <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/30 px-2.5 py-1 text-xs font-medium text-slate-300">
                  {linkResult.hasHttps ? (
                    <>
                      <Lock className="h-3 w-3 text-emerald-400" />
                      <span>HTTPS Present (Not a guarantee)</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3 w-3 text-rose-400" />
                      <span>No HTTPS (Unencrypted)</span>
                    </>
                  )}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Real Destination Hostname
                </p>
                <p className="mt-1 break-all font-mono text-base font-bold text-white">
                  {linkResult.hostname}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-300">
                {linkResult.explanation}
              </p>

              <div className="rounded-xl border border-white/10 bg-[#060b14]/80 p-4">
                <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  Detected Warning Signs
                </h4>
                <ul className="space-y-2">
                  {linkResult.warningSigns.map((sign, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-300"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                      <span>{sign}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#060b14]/80 p-4 lg:col-span-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Link Risk Score
                </p>
                <p className="mt-1 text-4xl font-extrabold text-white">
                  {linkResult.riskScore}
                  <span className="text-lg font-normal text-slate-400">/100</span>
                </p>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      linkResult.riskLevel === 'HIGH'
                        ? 'bg-rose-500'
                        : linkResult.riskLevel === 'MEDIUM'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${linkResult.riskScore}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Recommended Action
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-200">
                  {linkResult.recommendedAction}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
