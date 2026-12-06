import { useState, useEffect } from 'react';
import {
  X,
  AlertOctagon,
  PhoneCall,
  ExternalLink,
  Copy,
  Check,
  CheckSquare,
  Square,
  Info,
} from 'lucide-react';

const EMERGENCY_STEPS = [
  {
    step: 'STEP 1',
    text: 'Stop communicating with the suspected scammer. Do not send additional money, OTPs or passwords.',
  },
  {
    step: 'STEP 2',
    text: 'Contact your bank immediately using its official contact number and report the fraudulent transaction.',
  },
  {
    step: 'STEP 3',
    text: 'For financial cyber fraud in India, call 1930 as soon as possible.',
  },
  {
    step: 'STEP 4',
    text: 'Visit https://cybercrime.gov.in/ to report the incident.',
  },
  {
    step: 'STEP 5',
    text: 'Preserve transaction IDs, screenshots, phone numbers and other evidence.',
  },
  {
    step: 'STEP 6',
    text: 'Secure affected accounts and change compromised passwords using trusted devices.',
  },
];

export default function PanicModeModal({ onClose, onOpenFamilyAlert }) {
  const [checkedSteps, setCheckedSteps] = useState({});
  const [amountLost, setAmountLost] = useState('');
  const [utrId, setUtrId] = useState('');
  const [scammerContact, setScammerContact] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggleStep = (index) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const incidentSummary = [
    'CYBER FRAUD INCIDENT SUMMARY (FOR BANK / 1930 / CYBERCRIME.GOV.IN)',
    `Date & Time Prepared: ${new Date().toLocaleString()}`,
    `Approximate Amount Lost: ${amountLost.trim() || 'Not entered'}`,
    `Transaction / UTR ID: ${utrId.trim() || 'Not entered'}`,
    `Suspected Phone / UPI / Link: ${scammerContact.trim() || 'Not entered'}`,
    `What Happened: ${notes.trim() || 'Not entered'}`,
  ].join('\n');

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(incidentSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="panic-mode-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="cyber-surface my-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-rose-500/40 p-5 shadow-2xl sm:p-7">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-[0_0_24px_rgba(244,63,94,0.45)]">
              <AlertOctagon className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded-md bg-rose-500/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
                Emergency Panic Mode
              </span>
              <h2
                id="panic-mode-title"
                className="mt-1 text-xl font-extrabold text-white sm:text-2xl"
              >
                Take a deep breath. Follow these 6 steps right now.
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Panic Mode"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Big Elderly-Friendly Official Action Buttons */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href="tel:1930"
            className="flex items-center justify-center gap-2.5 rounded-2xl bg-rose-500 px-5 py-4 text-base font-extrabold text-white shadow-lg transition hover:bg-rose-400"
          >
            <PhoneCall className="h-5 w-5" />
            <span>CALL 1930 NOW (INDIA HELPLINE)</span>
          </a>

          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2.5 rounded-2xl bg-teal-500 px-5 py-4 text-base font-extrabold text-slate-950 shadow-lg transition hover:bg-teal-400"
          >
            <span>OPEN CYBERCRIME.GOV.IN</span>
            <ExternalLink className="h-5 w-5" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 6-Step Interactive Checklist */}
          <div className="space-y-3 lg:col-span-7">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Emergency Action Checklist (Tap to tick off)
            </h3>

            {EMERGENCY_STEPS.map((item, idx) => {
              const done = Boolean(checkedSteps[idx]);
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    done
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-white/10 bg-[#060b14] hover:border-white/25'
                  }`}
                >
                  {done ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                  )}
                  <div>
                    <span className="block text-xs font-extrabold text-rose-300">
                      {item.step}
                    </span>
                    <span
                      className={`mt-0.5 block text-sm leading-relaxed ${
                        done ? 'text-emerald-200 line-through' : 'text-slate-100'
                      }`}
                    >
                      {item.text}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Incident Summary Builder */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#060b14] p-4 lg:col-span-5">
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-300">
                Prepare Incident Summary
              </h3>
              <p className="text-xs text-slate-400">
                Fill what you know so you can quickly read or paste it to your bank or 1930 operator.
              </p>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Amount Lost (Rs.)
                </label>
                <input
                  type="text"
                  value={amountLost}
                  onChange={(e) => setAmountLost(e.target.value)}
                  placeholder="e.g. Rs. 15,000"
                  className="w-full rounded-xl border border-white/15 bg-[#0c1526] px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Transaction / UTR Number
                </label>
                <input
                  type="text"
                  value={utrId}
                  onChange={(e) => setUtrId(e.target.value)}
                  placeholder="e.g. 423198XXXXXX"
                  className="w-full rounded-xl border border-white/15 bg-[#0c1526] px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Scammer Phone / UPI ID / Link
                </label>
                <input
                  type="text"
                  value={scammerContact}
                  onChange={(e) => setScammerContact(e.target.value)}
                  placeholder="e.g. +91-98XXXXXX12 or fraud@upi"
                  className="w-full rounded-xl border border-white/15 bg-[#0c1526] px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Fake KYC link / Digital Arrest call..."
                  className="w-full rounded-xl border border-white/15 bg-[#0c1526] px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-slate-200"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Incident Summary Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Incident Summary</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFamilyAlert();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <span>Alert a Family Member</span>
              </button>
            </div>
          </div>
        </div>

        {/* Honest Disclaimer */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <strong>Important:</strong> Pause &amp; Check is an assistance guide—this app does not file a police complaint or block bank transactions on your behalf. Please call <strong>1930</strong>, contact your bank directly, and report at <strong>cybercrime.gov.in</strong>.
          </span>
        </div>
      </div>
    </div>
  );
}
