import {
  Activity,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  ShieldCheck,
  Lightbulb,
  Download,
  Award,
} from 'lucide-react';
import { SIMULATOR_PROGRESS_KEY, SCAM_SIMULATIONS } from '../data/scamSimulations.js';

const SAFETY_TIPS = [
  'Never share OTPs, UPI PINs, or CVV numbers—no bank or police officer will ever ask for them.',
  'You NEVER need to enter a UPI PIN or scan a QR code to receive money.',
  'Indian Police, CBI, and TRAI never conduct "Digital Arrests" on WhatsApp or Skype.',
  'Do not install .apk files or screen-sharing apps (AnyDesk/TeamViewer) sent by strangers.',
  'If you lose money to cyber fraud, call 1930 immediately and report on cybercrime.gov.in.',
];

export default function SafetyDashboardView({
  history,
  onDeleteHistoryItem,
  onClearHistory,
  onViewResult,
}) {
  const totalAnalyses = history.length;
  const highRiskCount = history.filter(
    (h) => h.analysis?.riskLevel === 'HIGH'
  ).length;
  const suspiciousCount = history.filter((h) =>
    ['HIGH', 'MEDIUM'].includes(h.analysis?.riskLevel)
  ).length;

  const categoryCounts = {};
  for (const item of history) {
    const cat = item.analysis?.scamType || 'Other';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  }
  const categories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  let simProgress = {};
  try {
    const raw = localStorage.getItem(SIMULATOR_PROGRESS_KEY);
    if (raw) simProgress = JSON.parse(raw) || {};
  } catch {
    simProgress = {};
  }
  const simCompleted = Object.keys(simProgress).length;

  const handleDownloadReport = () => {
    const lines = [
      'BEWARE AI — PERSONAL SAFETY REPORT (LOCAL DEVICE EXPORT)',
      `Generated: ${new Date().toLocaleString()}`,
      `Total Message Checks: ${totalAnalyses}`,
      `High-Risk Detections: ${highRiskCount}`,
      `Simulator Scenarios Completed: ${simCompleted} / ${SCAM_SIMULATIONS.length}`,
      '',
      'RECENT CHECKS:',
      ...history.map(
        (h) =>
          `- [${new Date(h.createdAt).toLocaleString()}] ${h.analysis?.riskLevel} (${h.analysis?.riskScore}/100) — ${h.analysis?.scamType}: ${h.preview || '(Screenshot)'}`
      ),
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `beware-ai-safety-report-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Personal Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cyber-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Analyses Performed</span>
            <Activity className="h-4 w-4 text-[#5496FF]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {totalAnalyses}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Stored locally on this device only
          </p>
        </div>

        <div className="cyber-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>High-Risk Detections</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-300">
            {highRiskCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Likely scam attempts caught early
          </p>
        </div>

        <div className="cyber-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Suspicious Messages</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-300">
            {suspiciousCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Medium or High risk flags
          </p>
        </div>

        <div className="cyber-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Simulator Progress</span>
            <Award className="h-4 w-4 text-[#4ADE80]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#4ADE80]">
            {simCompleted}/{SCAM_SIMULATIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Scam scenarios practiced
          </p>
        </div>
      </div>

      {/* Category Breakdown & Safety Tips */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="cyber-surface rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-teal-300">
            Scam Category Breakdown
          </h3>
          {categories.length === 0 ? (
            <p className="text-sm text-slate-400">
              No category data yet. Analyze a message or sample preset to see your breakdown.
            </p>
          ) : (
            <div className="space-y-3">
              {categories.map(([cat, count]) => {
                const pct = Math.round((count / totalAnalyses) * 100);
                return (
                  <div key={cat}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">{cat}</span>
                      <span className="text-slate-400">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="cyber-surface rounded-2xl p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300">
            <Lightbulb className="h-4 w-4" />
            <span>Everyday Safety Tips</span>
          </h3>
          <ul className="space-y-2.5">
            {SAFETY_TIPS.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Analysis History */}
      <section className="cyber-surface rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Recent Analysis History
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Privacy-first: screenshots are never saved in history, and only short previews are kept locally.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(history.length > 0 || simCompleted > 0) && (
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#08111E] px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#2E7BFF]"
              >
                <Download className="h-3.5 w-3.5 text-[#5496FF]" />
                <span>Download Report</span>
              </button>
            )}
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#08111E] p-6 text-center">
            <p className="text-sm font-medium text-slate-300">
              Your safety history is empty.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Run a message check in Scam Shield to start tracking detections.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#08111E] p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        item.analysis.riskLevel === 'HIGH'
                          ? 'bg-rose-500 text-white'
                          : item.analysis.riskLevel === 'MEDIUM'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {item.analysis.riskLevel} ({item.analysis.riskScore}/100)
                    </span>
                    <span className="text-xs font-semibold text-teal-300">
                      {item.analysis.scamType}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {item.preview || '(Screenshot analysis)'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewResult(item)}
                    className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(item.id)}
                    aria-label="Delete history item"
                    className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 transition hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
