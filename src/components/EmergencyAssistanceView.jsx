import { useState } from 'react';
import {
  PhoneCall,
  ExternalLink,
  AlertOctagon,
  Landmark,
  ShieldAlert,
  Copy,
  Check,
  ArrowRight,
  Volume2,
  VolumeX,
  Download,
} from 'lucide-react';
import { speakText, stopSpeech, isSpeechSupported } from '../utils/speech.js';
import { useI18n } from '../utils/i18nData.js';

const EMERGENCY_SCENARIOS = [
  {
    id: 'money-sent',
    title: 'Money Already Transferred',
    urgency: 'CRITICAL — ACT WITHIN GOLDEN HOUR',
    steps: [
      'Immediately call 1930 (India National Cyber Crime Helpline) and keep the UTR / transaction reference ID ready.',
      'Contact your bank immediately through its official helpline (on the back of your debit card or inside your banking app) to request a debit freeze or beneficiary lien.',
      'File a formal report at https://cybercrime.gov.in/ with transaction screenshots, bank statement lines, and the recipient UPI/account details.',
      'Do NOT pay any stranger offering "money recovery services" or "cyber clearance fees".',
    ],
  },
  {
    id: 'upi-fraud',
    title: 'Suspected UPI Fraud',
    urgency: 'CRITICAL — FREEZE & REPORT',
    steps: [
      'Take screenshots of the UPI app screen showing the recipient VPA, registered name, amount, and 12-digit UTR number.',
      'Call 1930 immediately—early reporting helps freeze funds across linked mule accounts.',
      'Raise a dispute inside your UPI app (PhonePe / GPay / Paytm / BHIM) AND call your issuing bank’s official fraud helpline.',
      'Temporarily disable international/online transactions or lower UPI limits inside your official bank app.',
    ],
  },
  {
    id: 'otp-shared',
    title: 'OTP Shared With Someone',
    urgency: 'URGENT — SECURE ACCOUNTS NOW',
    steps: [
      'Immediately call your bank’s official 24x7 fraud number to block netbanking, debit/credit cards, and UPI access.',
      'Change your internet banking password, UPI MPIN, and email password from a clean, trusted device.',
      'Check SMS alerts for unauthorized logins, new SIM/eSIM requests, or card additions.',
      'If any debit occurred, dial 1930 and file on https://cybercrime.gov.in/ right away.',
    ],
  },
  {
    id: 'fake-bank',
    title: 'Fake Bank Calls',
    urgency: 'HIGH RISK — DISCONNECT',
    steps: [
      'Hang up immediately. Real bank staff NEVER ask for OTPs, UPI PINs, ATM PINs, CVVs, or ask you to move money to a "safe account".',
      'Dial ONLY the official customer care number printed on the back of your card or inside your verified bank mobile app.',
      'Block the caller number and never call back numbers sent via SMS.',
    ],
  },
  {
    id: 'family-scam',
    title: 'Family Impersonation Scams',
    urgency: 'HIGH RISK — VERIFY OFFLINE',
    steps: [
      'End the call or stop replying to the unfamiliar WhatsApp/social profile immediately.',
      'Call your parent, sibling, friend, or classmate on their original saved phone number.',
      'Ask your offline Family Passphrase before sending a single rupee.',
      'Alert your family circle immediately so nobody else falls for the same impersonation.',
    ],
  },
  {
    id: 'remote-access',
    title: 'Installed Suspicious App / Remote Access',
    urgency: 'CRITICAL — DISCONNECT DEVICE',
    steps: [
      'Turn OFF Wi-Fi and Mobile Data on your phone/laptop immediately so the scammer loses screen control.',
      'Uninstall AnyDesk, TeamViewer, QuickSupport, RustDesk, or any unknown `.apk` installed during the call.',
      'Do NOT open your banking or UPI app while screen-sharing is active.',
      'Contact your bank through official channels to temporarily freeze outgoing transactions and change credentials from a separate clean device.',
    ],
  },
  {
    id: 'bank-compromise',
    title: 'Bank Account or Card Compromise',
    urgency: 'CRITICAL — FREEZE & BLOCK',
    steps: [
      'Immediately block your debit/credit card and freeze netbanking via your official bank app or card-back helpline.',
      'Call 1930 and file a complaint at https://cybercrime.gov.in/ with transaction reference numbers.',
      'Reset internet banking, UPI MPIN, and linked email passwords from a clean, trusted device.',
    ],
  },
  {
    id: 'clicked-link',
    title: 'Clicked a Malicious Link',
    urgency: 'HIGH RISK — SECURE & SCAN',
    steps: [
      'Close the browser tab immediately without entering any passwords, card details, or OTPs.',
      'If you entered credentials on the page, change those passwords immediately and enable 2-factor authentication.',
      'Inspect the URL safely in BEWARE AI’s Website & URL Checker and watch bank SMS alerts for 48 hours.',
    ],
  },
  {
    id: 'digital-arrest',
    title: 'Fake Digital Arrest Threat',
    urgency: 'HIGH RISK — HANG UP NOW',
    steps: [
      'Indian Police, CBI, ED, and Courts NEVER conduct "Digital Arrests" or demand verification money on video calls.',
      'Disconnect the Skype/WhatsApp video call immediately and stop sharing Aadhaar/bank details.',
      'Inform a trusted family member and report the caller number at https://cybercrime.gov.in/ or 1930.',
    ],
  },
  {
    id: 'social-compromise',
    title: 'Social Media / WhatsApp Compromise',
    urgency: 'HIGH RISK — RECOVER & WARN',
    steps: [
      'Warn your family and friends immediately (via phone call or another channel) not to send money to requests from your account.',
      'Open WhatsApp/Instagram Linked Devices and log out all unknown sessions, then enable Two-Step Verification PIN.',
      'Report the impersonated or hacked account to the platform’s official in-app support.',
    ],
  },
];

export default function EmergencyAssistanceView({ onOpenDigitalArrest }) {
  const [activeId, setActiveId] = useState('money-sent');
  const [incidentType, setIncidentType] = useState('Suspected UPI Fraud');
  const [utrRef, setUtrRef] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const { lang } = useI18n();

  const activeScenario =
    EMERGENCY_SCENARIOS.find((s) => s.id === activeId) || EMERGENCY_SCENARIOS[0];

  const buildSummaryText = () =>
    [
      'BEWARE AI — CYBER FRAUD INCIDENT SUMMARY (FOR 1930 / CYBERCRIME.GOV.IN / BANK)',
      `Incident Type: ${incidentType}`,
      `UTR / Transaction Reference (Never include PIN/OTP): ${utrRef || 'Not entered'}`,
      `Summary: ${notes || 'Not entered'}`,
      `Prepared At: ${new Date().toLocaleString()}`,
    ].join('\n');

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadSummary = () => {
    try {
      const blob = new Blob([buildSummaryText()], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `beware-ai-incident-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download errors
    }
  };

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const text = `${activeScenario.title}. ${activeScenario.steps.join(' ')}`;
    const started = speakText(text, lang, () => setSpeaking(false));
    if (started) setSpeaking(true);
  };

  return (
    <div className="space-y-6">
      {/* Primary 1930 + cybercrime.gov.in Banner */}
      <section className="rounded-2xl border border-[#FF4D4F]/45 bg-[#FF4D4F]/10 p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="font-mono-tech flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF7875]">
              <AlertOctagon className="h-4 w-4" />
              <span>EMERGENCY CYBER FRAUD RESPONSE (INDIA)</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              Act Fast: Freeze Your Bank Account &amp; Report Immediately
            </h2>
            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[#F4F7FC] sm:text-sm">
              BEWARE AI is an advisory shield and cannot directly block transactions or file police complaints for you. When financial fraud is suspected, immediately contact your bank through its official app or card-back helpline, dial <strong>1930</strong>, and report on <strong>cybercrime.gov.in</strong>.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
            <a
              href="tel:1930"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF4D4F] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Call 1930 Helpline</span>
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#0B1325] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#2E7BFF]"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Scenario Selector + Steps */}
      <section className="cyber-surface rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9DB0CE]">
          Choose what happened right now:
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {EMERGENCY_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setActiveId(sc.id)}
              className={`rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                activeId === sc.id
                  ? 'border-[#2E7BFF] bg-[#2E7BFF] text-white'
                  : 'border-white/10 bg-[#111C33] text-[#E6ECF8] hover:border-[#2E7BFF]/50'
              }`}
            >
              {sc.title}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-[#060B18] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h3 className="text-base font-bold text-white sm:text-lg">
              {activeScenario.title}
            </h3>
            <div className="flex items-center gap-2">
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={handleToggleSpeak}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111C33] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:border-[#2E7BFF]"
                >
                  {speaking ? (
                    <VolumeX className="h-3.5 w-3.5 text-[#FF7875]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#5496FF]" />
                  )}
                  <span>{speaking ? 'Stop Audio' : 'Read Aloud'}</span>
                </button>
              )}
              <span className="rounded bg-[#FF4D4F]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FF7875]">
                {activeScenario.urgency}
              </span>
            </div>
          </div>

          <ol className="mt-4 space-y-3">
            {activeScenario.steps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#111C33] p-3.5 text-xs leading-relaxed text-[#F4F7FC] sm:text-sm"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2E7BFF] text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2E7BFF]/30 bg-[#0B1325] p-4">
            <div className="flex items-center gap-2.5 text-xs text-[#9DB0CE]">
              <Landmark className="h-4 w-4 shrink-0 text-[#5496FF]" />
              <span>On a threatening fake Police / CBI / Customs video call?</span>
            </div>
            {onOpenDigitalArrest && (
              <button
                type="button"
                onClick={onOpenDigitalArrest}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5496FF] hover:text-white"
              >
                <span>Open Digital Arrest Protocol</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Safe Incident Summary Builder */}
      <section className="cyber-surface rounded-2xl p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
          <ShieldAlert className="h-4 w-4 text-[#FF7A2F]" />
          <span>Prepare Incident Notes for 1930 / Your Bank (Stays Locally in Browser)</span>
        </h3>
        <p className="mt-1 text-xs text-[#9DB0CE]">
          Organize facts cleanly before calling 1930 or submitting at cybercrime.gov.in. Never type your UPI PIN, ATM PIN, OTP, or CVV here.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            aria-label="Incident category"
            className="rounded-xl border border-white/15 bg-[#060B18] px-3.5 py-2.5 text-xs text-white focus:border-[#2E7BFF] focus:outline-none"
          >
            {EMERGENCY_SCENARIOS.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={utrRef}
            onChange={(e) => setUtrRef(e.target.value)}
            placeholder="12-digit UTR / Transaction Ref (never PIN/OTP)"
            aria-label="Transaction UTR reference"
            className="font-mono-tech rounded-xl border border-white/15 bg-[#060B18] px-3.5 py-2.5 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Date, time, amount, suspected UPI ID / caller number / link..."
          aria-label="Incident summary notes"
          className="mt-3 w-full rounded-xl border border-white/15 bg-[#060B18] px-3.5 py-2.5 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2E7BFF] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Incident Notes Copied' : 'Copy Incident Summary'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#08111E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#2E7BFF]"
          >
            <Download className="h-4 w-4 text-[#5496FF]" />
            <span>Download .txt Report</span>
          </button>
        </div>
      </section>
    </div>
  );
}
