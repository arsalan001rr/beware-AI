import { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  Copy,
  Check,
  Users,
  Cpu,
  WifiOff,
  CheckCircle2,
  PhoneCall,
  ExternalLink,
  HeartHandshake,
  MessageCircle,
  Brain,
  FileSearch,
  Info,
  Shield,
} from 'lucide-react';

const RISK_STYLES = {
  HIGH: {
    border: 'border-rose-500/35',
    bg: 'bg-rose-500/10',
    badge: 'bg-rose-500 text-white',
    stroke: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.35)',
    text: 'text-rose-200',
    Icon: ShieldAlert,
    defaultCategory: 'High Risk — Likely Scam',
  },
  MEDIUM: {
    border: 'border-amber-500/35',
    bg: 'bg-amber-500/10',
    badge: 'bg-amber-500 text-slate-950',
    stroke: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.35)',
    text: 'text-amber-200',
    Icon: AlertTriangle,
    defaultCategory: 'Medium Risk — Suspicious',
  },
  LOW: {
    border: 'border-emerald-500/35',
    bg: 'bg-emerald-500/10',
    badge: 'bg-emerald-500 text-slate-950',
    stroke: '#10b981',
    glow: 'rgba(16, 185, 129, 0.35)',
    text: 'text-emerald-200',
    Icon: ShieldCheck,
    defaultCategory: 'Low Risk — Verify Carefully',
  },
};

function RiskGauge({ score, stroke, glow }) {
  const clamped = Math.max(0, Math.min(100, score || 0));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#080F1C] p-4">
      <span className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Risk Score
      </span>
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="10"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              filter: `drop-shadow(0 0 8px ${glow})`,
              transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-white">{clamped}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            / 100
          </span>
        </div>
      </div>
    </div>
  );
}

export function AnalysisSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Analyzing message"
      className="cyber-surface w-full animate-pulse rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-48 rounded-full bg-white/10" />
        <div className="h-8 w-36 rounded-lg bg-white/10" />
      </div>
      <div className="mb-5 h-36 w-full rounded-2xl bg-white/[0.06]" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-44 rounded-xl bg-white/[0.05]" />
        <div className="h-44 rounded-xl bg-white/[0.05]" />
      </div>
    </section>
  );
}

export default function ResultsDashboard({
  result,
  onOpenFamilyAlert,
  onShareToFamilyShield,
  sharedToFamily,
}) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);

  if (!result) return null;

  const style = RISK_STYLES[result.riskLevel] || RISK_STYLES.MEDIUM;
  const RiskIcon = style.Icon;
  const riskCategory = result.riskCategory || style.defaultCategory;
  const evidenceList = result.evidence || result.redFlags || [];
  const tacticsList = result.manipulationTactics || [];
  const immediateSteps = result.immediateSafetyInstructions || [];

  const copyText = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setter(true);
      setTimeout(() => setter(false), 2000);
    }
  };

  const fullSummaryText = [
    `BEWARE AI Verdict (AI Estimate): ${riskCategory} (${result.riskScore}/100)`,
    `Scam Category: ${result.scamType}`,
    `3-Second Verdict: ${result.verdictHeadline}`,
    `Why Suspicious: ${result.whySuspicious || result.calmAdvice}`,
    '',
    'Extracted Evidence:',
    ...evidenceList.map((e) => `- ${e}`),
    '',
    'Recommended Next Actions:',
    ...result.whatToDoNext.map((step, i) => `${i + 1}. ${step}`),
    '',
    `Safe Reply: ${result.safeReply}`,
    '',
    'India Cyber Crime Helplines: Call 1930 or visit https://cybercrime.gov.in/',
  ].join('\n');

  return (
    <section
      aria-live="polite"
      className="cyber-surface page-enter w-full rounded-2xl p-4 shadow-xl sm:p-6"
    >
      {/* Engine Source & Quick Actions */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-slate-200">
          {result.engine === 'gemini' ? (
            <>
              <Cpu className="h-3.5 w-3.5 text-[#5496FF]" />
              <span>AI Risk Estimate ({result.model || 'gemini'}) — Not a Guarantee</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-[#FF7A2F]" />
              <span>Rule-Based Estimate (Offline Fallback)</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyText(fullSummaryText, setCopiedSummary)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Summary Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenFamilyAlert}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2E7BFF] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#5496FF]"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Alert Family</span>
          </button>
        </div>
      </div>

      {result.fallbackReason && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          <strong>Note:</strong> {result.fallbackReason}
        </div>
      )}

      {/* 3-Second Verdict Banner + Risk Gauge */}
      <div className={`rounded-2xl border p-4 sm:p-5 ${style.border} ${style.bg}`}>
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
          <div className="space-y-3.5 lg:col-span-8">
            <div className="flex items-start gap-3">
              <div className={`rounded-xl p-2.5 ${style.badge}`}>
                <RiskIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${style.badge}`}
                  >
                    {riskCategory}
                  </span>
                  <span className="rounded-md border border-white/10 bg-black/30 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                    {result.scamType}
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  3-Second Verdict
                </p>
                <h3 className={`text-lg font-extrabold sm:text-xl ${style.text}`}>
                  {result.verdictHeadline}
                </h3>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#060b14]/85 p-3.5">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-teal-400">
                  Why This Matters
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-200">
                  {result.whySuspicious || result.calmAdvice}
                </p>
                {result.whySuspicious && result.calmAdvice && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {result.calmAdvice}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <RiskGauge
              score={result.riskScore}
              stroke={style.stroke}
              glow={style.glow}
            />
          </div>
        </div>
      </div>

      {/* Two-Column Intelligence Grid */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Column: Evidence, Tactics & Safe Reply */}
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-white/[0.08] bg-[#060b14]/85 p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <FileSearch className="h-4 w-4 text-rose-400" />
              <span>Evidence Extracted from Message</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {evidenceList.map((item, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-200"
                >
                  {item}
                </span>
              ))}
            </div>

            {tacticsList.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-3">
                <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Brain className="h-3.5 w-3.5" />
                  <span>Psychological Manipulation Tactics</span>
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {tacticsList.map((tactic, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-200"
                    >
                      {tactic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#060b14]/85 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                <MessageCircle className="h-4 w-4 text-slate-400" />
                <span>Suggested Safe Reply</span>
              </h4>
              <button
                type="button"
                onClick={() => copyText(result.safeReply, setCopiedReply)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                {copiedReply ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Reply</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {result.safeReply}
            </p>
          </div>
        </div>

        {/* Right Column: Immediate Safety, Next Actions & Helplines */}
        <div className="flex flex-col gap-5">
          {immediateSteps.length > 0 && (
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
              <h4 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-rose-200">
                <Shield className="h-4 w-4 text-rose-400" />
                <span>Immediate Safety Instructions</span>
              </h4>
              <ul className="space-y-2">
                {immediateSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm leading-relaxed text-slate-200"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex-1 rounded-xl border border-white/[0.08] bg-[#060b14]/85 p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Recommended Next Actions</span>
            </h4>
            <ol className="space-y-2.5">
              {result.whatToDoNext.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-xs font-bold text-teal-300 ring-1 ring-teal-500/35">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-teal-500/30 bg-teal-500/10 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-white">
                Need help or already shared money/OTP?
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-teal-300">
                <a
                  href="tel:1930"
                  className="inline-flex items-center gap-1 underline decoration-teal-500/50 underline-offset-2 hover:text-teal-200"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>Call 1930 (Cyber Crime Helpline)</span>
                </a>
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-teal-500/50 underline-offset-2 hover:text-teal-200"
                >
                  <span>cybercrime.gov.in</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenFamilyAlert}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-xs transition hover:bg-teal-400"
            >
              <Users className="h-4 w-4" />
              <span>Send Family Alert</span>
            </button>

            {onShareToFamilyShield && (
              <button
                type="button"
                disabled={sharedToFamily}
                onClick={() => onShareToFamilyShield(result)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#19D3B4]/40 bg-[#19D3B4]/15 px-4 py-2.5 text-xs font-bold text-[#19D3B4] transition hover:bg-[#19D3B4]/25 disabled:opacity-60"
              >
                <Users className="h-4 w-4" />
                <span>
                  {sharedToFamily
                    ? 'Shared to FamilyShield'
                    : 'Share Verdict to FamilyShield'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Clear Uncertainty Indicator */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-[#060b14] px-3.5 py-2.5 text-xs text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
        <span>
          <strong className="text-slate-300">Confidence &amp; Uncertainty:</strong>{' '}
          {result.uncertaintyIndicator ||
            'Automated checks assist your judgment and cannot guarantee safety. Always verify independently using official channels.'}
        </span>
      </div>
    </section>
  );
}
