import { useState } from 'react';
import {
  VideoOff,
  ShieldAlert,
  Clock,
  EyeOff,
  FileWarning,
  Banknote,
  Copy,
  Check,
  Users,
  PhoneCall,
  ExternalLink,
  CheckSquare,
  Square,
} from 'lucide-react';

const TACTICS = [
  {
    icon: ShieldAlert,
    title: 'Fake Police & CBI Impersonation',
    desc: 'Callers wear fake uniforms on Skype/WhatsApp video and claim your Aadhaar, SIM, or bank account is in a crime case.',
  },
  {
    icon: Clock,
    title: 'Artificial Urgency',
    desc: 'They say an arrest warrant will be executed in 1–2 hours unless you stay on the video call.',
  },
  {
    icon: EyeOff,
    title: 'Demands for Secrecy',
    desc: 'They order you: "Do not tell your family or friends, this is a national security investigation."',
  },
  {
    icon: VideoOff,
    title: 'Video-Call Intimidation',
    desc: 'They keep your camera on to watch you, isolate you, and stop you from verifying with anyone.',
  },
  {
    icon: FileWarning,
    title: 'Fake Legal Notices',
    desc: 'They send edited PDFs with RBI, Supreme Court, CBI, or ED logos to look real.',
  },
  {
    icon: Banknote,
    title: 'Verification Payments',
    desc: 'They ask you to transfer money to a "RBI verification account" or "security deposit" and promise a refund.',
  },
];

const SAFETY_CHECKLIST = [
  'Hang up the video call immediately—you will NOT be arrested for disconnecting.',
  'Never transfer money for "verification", "bail", or "security deposit".',
  'Tell a trusted family member or friend right away.',
  'Take screenshots of the caller number and fake notices, then block the caller.',
  'Report the attempt at cybercrime.gov.in or call 1930 if any money was sent.',
];

const CALM_HANGUP_SCRIPT =
  'I do not verify legal or police matters on video calls. I am disconnecting now and will contact my local police station and 1930 directly.';

export default function DigitalArrestView({ onOpenFamilyAlert }) {
  const [isActiveThreat, setIsActiveThreat] = useState(false);
  const [checked, setChecked] = useState({});
  const [copiedScript, setCopiedScript] = useState(false);

  const toggleCheck = (i) => {
    setChecked((prev) => ({ ...prev, [i]: !prev[i] }));
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(CALM_HANGUP_SCRIPT);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      setCopiedScript(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Urgent Question Banner */}
      <section className="cyber-surface rounded-2xl border border-rose-500/35 bg-gradient-to-r from-rose-500/15 via-[#0c1526] to-teal-500/10 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
              <VideoOff className="h-3.5 w-3.5" />
              Digital Arrest Protection
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-white sm:text-2xl">
              Is someone threatening you with arrest or demanding money on a video call?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              <strong>Truth:</strong> Legitimate Indian authorities (Police, CBI, ED, TRAI, Customs, or Courts) <strong>NEVER</strong> conduct arrests through threatening video calls or demand money to avoid arrest.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsActiveThreat((v) => !v)}
            className="shrink-0 rounded-xl bg-rose-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-rose-400"
          >
            {isActiveThreat ? 'Hide Quick Calm Guide' : 'Yes — Help Me Right Now'}
          </button>
        </div>

        {isActiveThreat && (
          <div className="mt-5 rounded-xl border border-emerald-500/35 bg-[#060b14] p-4">
            <p className="text-sm font-bold text-emerald-300">
              You are safe. It is 100% a scam. Hang up right now.
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Put your phone down, take a deep breath, and call a family member. You are not in legal trouble.
            </p>
          </div>
        )}
      </section>

      {/* 6 Scammer Tactics */}
      <section className="cyber-surface rounded-2xl p-5 sm:p-6">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-teal-300">
          How "Digital Arrest" Scams Trick People
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TACTICS.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="rounded-xl border border-white/10 bg-[#060b14] p-4"
              >
                <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                  <Icon className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-bold text-white">{t.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {t.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Action Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Immediate Safety Checklist */}
        <section className="cyber-surface rounded-2xl p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-emerald-300">
            Immediate Safety Checklist
          </h3>
          <div className="space-y-2.5">
            {SAFETY_CHECKLIST.map((item, i) => {
              const isDone = Boolean(checked[i]);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleCheck(i)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                    isDone
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-white/10 bg-[#060b14] hover:border-white/25'
                  }`}
                >
                  {isDone ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span
                    className={`text-sm ${
                      isDone ? 'text-emerald-200 line-through' : 'text-slate-200'
                    }`}
                  >
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Calm Hang-up Script + Family + Helplines */}
        <section className="cyber-surface flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-300">
                Calm Hang-Up Script
              </h3>
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                {copiedScript ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Script</span>
                  </>
                )}
              </button>
            </div>

            <blockquote className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-4 text-sm italic leading-relaxed text-slate-100">
              &ldquo;{CALM_HANGUP_SCRIPT}&rdquo;
            </blockquote>
          </div>

          <div className="space-y-3 rounded-xl border border-white/10 bg-[#060b14] p-4">
            <p className="text-xs font-semibold text-slate-300">
              Break their secrecy trap: tell someone you trust right away.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenFamilyAlert}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <Users className="h-4 w-4" />
                <span>Alert Trusted Family</span>
              </button>

              <a
                href="tel:1930"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-400"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Call 1930</span>
              </a>

              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
