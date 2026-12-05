import { useState } from 'react';
import {
  ShieldCheck,
  Mic,
  Link2,
  VideoOff,
  AlertOctagon,
  SearchCheck,
  ArrowRight,
  BarChart3,
  ShieldAlert,
  Clock,
  Sparkles,
  Lock,
  UserCheck,
  Users,
  MapPin,
} from 'lucide-react';
import { SAMPLE_SCAMS } from '../data/sampleScams.js';

function CyberShieldIllustration() {
  return (
    <div className="relative flex items-center justify-center py-4">
      <div className="relative flex h-60 w-60 items-center justify-center sm:h-68 sm:w-68">
        <svg
          viewBox="0 0 240 240"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="rgba(25, 211, 180, 0.16)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <circle
            cx="120"
            cy="120"
            r="82"
            fill="none"
            stroke="rgba(25, 211, 180, 0.28)"
            strokeWidth="1.5"
          />
          <circle
            cx="120"
            cy="120"
            r="56"
            fill="rgba(25, 211, 180, 0.06)"
            stroke="rgba(25, 211, 180, 0.35)"
            strokeWidth="1"
          />
          <circle cx="120" cy="12" r="4" fill="#19D3B4" />
          <circle cx="215" cy="155" r="3.5" fill="#10b981" />
          <circle cx="32" cy="165" r="3.5" fill="#19D3B4" />
        </svg>

        <div className="shield-float relative flex h-24 w-24 items-center justify-center rounded-3xl border border-[#19D3B4]/40 bg-[#101B2C] shadow-[0_0_40px_rgba(25,211,180,0.2)]">
          <ShieldCheck className="h-12 w-12 text-[#19D3B4]" />
        </div>

        <div className="absolute top-4 right-0 rounded-xl border border-white/10 bg-[#142238]/95 px-3 py-1.5 shadow-lg backdrop-blur-sm">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            AI Shield Active
          </span>
        </div>

        <div className="absolute bottom-5 left-0 rounded-xl border border-white/10 bg-[#142238]/95 px-3 py-1.5 shadow-lg backdrop-blur-sm">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#19D3B4]">
            <Lock className="h-3 w-3" />
            1930 Ready
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardView({
  history,
  isAiActive,
  onNavigate,
  onQuickAnalyze,
  onOpenPanicMode,
}) {
  const [quickText, setQuickText] = useState('');

  const highRiskCount = history.filter(
    (h) => h.analysis?.riskLevel === 'HIGH'
  ).length;
  const mediumRiskCount = history.filter(
    (h) => h.analysis?.riskLevel === 'MEDIUM'
  ).length;

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickText.trim()) {
      onNavigate('shield');
      return;
    }
    onQuickAnalyze(quickText);
  };

  const quickTools = [
    {
      id: 'shield',
      title: 'Scam Checker',
      desc: 'Analyze SMS, WhatsApp, email, or screenshots.',
      icon: SearchCheck,
      accent: 'text-[#19D3B4] bg-[#19D3B4]/10 border-[#19D3B4]/25',
    },
    {
      id: 'trustcheck',
      title: 'TrustCheck AI',
      desc: 'Verify if a caller, bank, or official is genuine.',
      icon: UserCheck,
      accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      id: 'family',
      title: 'FamilyShield',
      desc: 'Connected family SOS, alerts, check-ins & chat.',
      icon: Users,
      accent: 'text-[#19D3B4] bg-[#19D3B4]/10 border-[#19D3B4]/25',
    },
    {
      id: 'cybertrace',
      title: 'CyberTrace AI',
      desc: 'Authorized digital forensics & location intelligence.',
      icon: MapPin,
      accent: 'text-sky-300 bg-sky-500/10 border-sky-500/25',
    },
    {
      id: 'voice',
      title: 'Pause AI Voice',
      desc: 'Speak naturally with your real-time safety companion.',
      icon: Mic,
      accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      id: 'links',
      title: 'Link Shield',
      desc: 'Inspect suspicious URLs safely without opening them.',
      icon: Link2,
      accent: 'text-sky-300 bg-sky-500/10 border-sky-500/25',
    },
    {
      id: 'digital-arrest',
      title: 'Digital Arrest Protection',
      desc: 'Fake Police/CBI video call checklist & hang-up script.',
      icon: VideoOff,
      accent: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
    },
    {
      id: 'safety',
      title: 'My Safety',
      desc: 'View personal threat stats and manage local history.',
      icon: BarChart3,
      accent: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/25',
    },
  ];

  return (
    <div className="page-enter space-y-8">
      {/* 1. ScamShield-Style Hero Section */}
      <section className="cyber-surface relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#19D3B4]/30 bg-[#19D3B4]/10 px-3.5 py-1 text-xs font-semibold text-[#19D3B4]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>One-Stop Portal for Scam Protection</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Stop. Think. Verify.
            </h2>

            <p className="mt-3 text-lg font-semibold text-slate-200 sm:text-xl">
              Your AI-powered shield against digital scams, fake authorities and online fraud.
            </p>

            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Analyze suspicious messages, verify risky links and get instant guidance before scammers manipulate you.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('shield')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#19D3B4] px-6 py-3.5 text-sm font-bold text-[#080F1C] shadow-[0_8px_24px_rgba(25,211,180,0.25)] transition hover:bg-[#2be4c5]"
              >
                <SearchCheck className="h-4 w-4" />
                <span>Check a Suspicious Message</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenPanicMode}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(244,63,94,0.3)] transition hover:bg-rose-400"
              >
                <AlertOctagon className="h-4 w-4" />
                <span>I&apos;ve Been Scammed</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('voice')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#101B2C] px-5 py-3.5 text-sm font-semibold text-white transition hover:border-[#19D3B4]/50 hover:bg-[#142238]"
              >
                <Mic className="h-4 w-4 text-[#19D3B4]" />
                <span>Talk to Pause AI</span>
              </button>
            </div>

            <p className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Your digital safety starts with one simple check.</span>
            </p>
          </div>

          <div className="lg:col-span-5">
            <CyberShieldIllustration />
          </div>
        </div>
      </section>

      {/* 2. "I want to..." Action Pathways Section (ScamShield layout) */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#19D3B4]">
            What would you like to do?
          </p>
          <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
            I want to...
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="cyber-surface cyber-card-hover flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#19D3B4]/30 bg-[#19D3B4]/10 text-[#19D3B4]">
                <SearchCheck className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-white">
                Check if it&apos;s a scam
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                Unsure about an SMS, WhatsApp message, screenshot, or website link? Check it in seconds before clicking or paying.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('shield')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#19D3B4] px-4 py-2 text-xs font-bold text-[#080F1C] transition hover:bg-[#2be4c5]"
              >
                <span>Check Message</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('links')}
                className="rounded-xl border border-white/15 bg-[#080F1C] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-[#19D3B4]/50"
              >
                Check Link
              </button>
            </div>
          </div>

          <div className="cyber-surface cyber-card-hover flex flex-col justify-between rounded-2xl border border-rose-500/30 p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/15 text-rose-300">
                <AlertOctagon className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-white">
                Get help — I&apos;ve been scammed
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                Follow our step-by-step emergency checklist, call 1930 immediately, or stop a fake Digital Arrest video call.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenPanicMode}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-400"
              >
                <span>Open Panic Mode</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('digital-arrest')}
                className="rounded-xl border border-white/15 bg-[#080F1C] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-rose-400/50"
              >
                Digital Arrest
              </button>
            </div>
          </div>

          <div className="cyber-surface cyber-card-hover flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                <Users className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-white">
                Verify callers &amp; protect family
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                Verify if a caller is genuinely from your bank or government, or connect your family in real time with FamilyShield.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('trustcheck')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <span>TrustCheck AI</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('family')}
                className="rounded-xl border border-white/15 bg-[#080F1C] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-[#19D3B4]/50"
              >
                FamilyShield
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Quick Check & Risk Overview Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="cyber-surface rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white sm:text-lg">
                Quick Scam Check
              </h3>
              <p className="text-xs text-slate-400">
                Paste a suspicious message or try a realistic Indian scam preset.
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isAiActive
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {isAiActive ? 'Gemini AI Ready' : 'Offline Rule Shield'}
            </span>
          </div>

          <form onSubmit={handleQuickSubmit} className="space-y-3">
            <textarea
              rows={3}
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="Paste a suspicious WhatsApp message, bank KYC SMS, or job offer..."
              className="w-full rounded-xl border border-white/10 bg-[#080F1C] p-3.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/60 focus:outline-none focus:ring-2 focus:ring-[#19D3B4]/20"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_SCAMS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => onQuickAnalyze(sample.message, sample.id)}
                    className="rounded-lg border border-white/10 bg-[#101B2C] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-[#19D3B4]/40 hover:text-white"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#19D3B4] px-4 py-2 text-xs font-bold text-[#080F1C] transition hover:bg-[#2be4c5]"
              >
                <SearchCheck className="h-3.5 w-3.5" />
                <span>Analyze Now</span>
              </button>
            </div>
          </form>
        </section>

        <section className="cyber-surface flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white sm:text-lg">
                Safety Overview &amp; Recent Checks
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('safety')}
                className="text-xs font-semibold text-[#19D3B4] hover:underline"
              >
                View All
              </button>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-[#080F1C] p-3">
                <p className="text-[11px] text-slate-400">Total Checks</p>
                <p className="mt-1 text-xl font-extrabold text-white">
                  {history.length}
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3">
                <p className="text-[11px] text-rose-300">High Risk</p>
                <p className="mt-1 text-xl font-extrabold text-rose-200">
                  {highRiskCount}
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                <p className="text-[11px] text-amber-300">Medium Risk</p>
                <p className="mt-1 text-xl font-extrabold text-amber-200">
                  {mediumRiskCount}
                </p>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080F1C] p-3.5 text-xs text-slate-400">
                <Clock className="h-4 w-4 shrink-0 text-[#19D3B4]" />
                <span>
                  No recent checks yet. Try a sample scenario or paste a message to begin.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {history.slice(0, 2).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {item.analysis.scamType}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {item.preview || '(Screenshot scan)'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        item.analysis.riskLevel === 'HIGH'
                          ? 'bg-rose-500 text-white'
                          : item.analysis.riskLevel === 'MEDIUM'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {item.analysis.riskScore}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 4. Explore All Protection Modules */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#19D3B4]">
              Protection Suite
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
              Explore All Security Tools
            </h3>
          </div>
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5 text-[#19D3B4]" />
            8 active modules
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="cyber-surface cyber-card-hover flex flex-col items-start rounded-2xl p-4 text-left"
              >
                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl border ${tool.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-white">{tool.title}</span>
                <span className="mt-1 text-xs leading-relaxed text-slate-400">
                  {tool.desc}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
