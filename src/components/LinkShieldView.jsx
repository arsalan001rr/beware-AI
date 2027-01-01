import { useState } from 'react';
import {
  Link2,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  SearchCheck,
  Lock,
  Unlock,
  Loader2,
  Database,
  Copy,
  Check,
} from 'lucide-react';
import { analyzeLink, SAMPLE_LINKS } from '../utils/linkAnalyzer.js';
import ReportIdentifierBox from './ui/ReportIdentifierBox.jsx';

export default function LinkShieldView() {
  const [urlInput, setUrlInput] = useState('');
  const [linkResult, setLinkResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopySummary = async () => {
    if (!linkResult) return;
    const summary = [
      'BEWARE AI — URL Safety Summary',
      `Hostname: ${linkResult.hostname}`,
      `Risk Category: ${linkResult.riskCategory} (${linkResult.riskScore}/100)`,
      `HTTPS: ${linkResult.hasHttps ? 'Yes (Encryption != Legitimacy)' : 'No (Insecure HTTP)'}`,
      `Recommendation: ${linkResult.recommendation}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const inspectUrl = async (raw) => {
    if (!raw.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/verify-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: raw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not inspect URL.');
        setLinkResult(null);
      } else {
        setLinkResult(data);
      }
    } catch {
      const fallback = analyzeLink(raw);
      setLinkResult({
        ...fallback,
        sourceAttribution: [
          {
            source: 'BEWARE AI Browser Static URL Analyzer',
            status: 'Completed (URL never opened)',
            detail: 'Server threat feed unreachable; pattern checks completed safely offline.',
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = (e) => {
    e?.preventDefault();
    inspectUrl(urlInput);
  };

  const handleSelectSample = (sample) => {
    setUrlInput(sample.url);
    inspectUrl(sample.url);
  };

  return (
    <div className="space-y-6">
      <section className="cyber-surface w-full rounded-2xl p-6">
        <div className="mb-4">
          <div className="font-mono-tech mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
            <Link2 className="h-3.5 w-3.5" />
            <span>CORE MODULE 06 // WEBSITE &amp; URL CHECKER</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
            Inspect a suspicious website link without opening it
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
            Paste any link from SMS, WhatsApp, or email. BEWARE AI inspects domain spoofing patterns, dangerous schemes, and authorized phishing threat feeds without ever visiting or executing the URL.
          </p>
        </div>

        <div className="mb-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#9DB0CE]">
            Demo Phishing Examples:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SAMPLE_LINKS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className="flex flex-col items-start rounded-xl border border-white/10 bg-[#111C33] p-3 text-left transition hover:border-[#2E7BFF]"
              >
                <span className="text-xs font-bold text-white">{sample.label}</span>
                <span className="font-mono-tech mt-1 w-full truncate text-[11px] text-[#5496FF]">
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
            placeholder="Paste suspicious URL (e.g. http://sbi-kyc-verify-india.top/login)"
            aria-label="Suspicious URL input"
            className="font-mono-tech flex-1 rounded-xl border border-white/15 bg-[#060B18] px-4 py-3 text-sm text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none focus:ring-2 focus:ring-[#2E7BFF]/25"
          />
          <button
            type="submit"
            disabled={loading || !urlInput.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7BFF] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SearchCheck className="h-4 w-4" />}
            <span>Check Link Safely</span>
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-3 rounded-lg border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-4 py-2.5 text-xs font-semibold text-[#FF7875]">
            {error}
          </p>
        )}
      </section>

      {linkResult && (
        <section
          aria-live="polite"
          className={`cyber-surface space-y-5 rounded-2xl p-6 ${
            linkResult.riskLevel === 'HIGH'
              ? 'border-[#FF4D4F]/50'
              : linkResult.riskLevel === 'MEDIUM'
                ? 'border-[#FF7A2F]/50'
                : 'border-[#22C55E]/40'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {linkResult.riskLevel === 'HIGH' ? (
                <ShieldAlert className="h-5 w-5 text-[#FF4D4F]" />
              ) : linkResult.riskLevel === 'MEDIUM' ? (
                <AlertTriangle className="h-5 w-5 text-[#FF7A2F]" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-[#22C55E]" />
              )}
              <span className="text-sm font-bold text-white">
                {linkResult.riskCategory}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  linkResult.riskLevel === 'HIGH'
                    ? 'bg-[#FF4D4F] text-white'
                    : linkResult.riskLevel === 'MEDIUM'
                      ? 'bg-[#FF7A2F] text-black'
                      : 'bg-[#22C55E] text-black'
                }`}
              >
                Risk Score: {linkResult.riskScore} / 100
              </span>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#111C33] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:border-[#2E7BFF]"
              >
                {copied ? <Check className="h-3 w-3 text-[#4ADE80]" /> : <Copy className="h-3 w-3 text-[#5496FF]" />}
                <span>{copied ? 'Copied' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#060B18] p-3.5 text-xs">
            <span className="text-[#9DB0CE]">Inspected Hostname:</span>
            <code className="font-mono-tech font-semibold text-[#5496FF]">{linkResult.hostname}</code>
            <span
              className={`ml-auto inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                linkResult.hasHttps
                  ? 'bg-white/10 text-[#E6ECF8]'
                  : 'bg-[#FF4D4F]/15 text-[#FF7875]'
              }`}
            >
              {linkResult.hasHttps ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
              {linkResult.hasHttps
                ? 'HTTPS (Encryption ≠ Legitimacy)'
                : 'No HTTPS (Insecure HTTP)'}
            </span>
          </div>

          {linkResult.safeBrowsingMatches?.length > 0 && (
            <div className="rounded-xl border border-[#FF4D4F]/50 bg-[#FF4D4F]/15 p-4 text-xs font-bold text-[#FF7875]">
              THREAT INTELLIGENCE MATCH: Flagged by Google Safe Browsing ({linkResult.safeBrowsingMatches.map((m) => m.threatType).join(', ')}). Do NOT visit this website.
            </div>
          )}

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-white">
              Security Indicators
            </h3>
            <ul className="space-y-2">
              {linkResult.findings?.map((finding, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#111C33] px-4 py-2.5 text-xs leading-relaxed text-[#E6ECF8]"
                >
                  • {finding}
                </li>
              ))}
            </ul>
          </div>

          {linkResult.sourceAttribution && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                <Database className="h-3.5 w-3.5 text-[#5496FF]" />
                <span>Source Attribution</span>
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {linkResult.sourceAttribution.map((s, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-[#111C33] p-3.5">
                    <p className="text-xs font-bold text-white">{s.source}</p>
                    <p className="mt-1 text-[11px] font-semibold text-[#5496FF]">{s.status}</p>
                    <p className="mt-1 text-[11px] text-[#9DB0CE]">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#2E7BFF]/35 bg-[#2E7BFF]/10 p-4 text-xs leading-relaxed text-[#F4F7FC]">
            <strong className="text-[#5496FF]">Recommendation: </strong>
            {linkResult.recommendation}
          </div>
        </section>
      )}

      <ReportIdentifierBox
        identifierType="url"
        identifierValue={urlInput}
        label="website URL"
      />
    </div>
  );
}
