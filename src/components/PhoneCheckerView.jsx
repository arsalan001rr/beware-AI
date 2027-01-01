import { useState } from 'react';
import {
  Phone,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  HelpCircle,
  Loader2,
  Database,
  Clock,
  Copy,
  Check,
} from 'lucide-react';
import { validatePhoneNumber } from '../utils/validators.js';
import ReportIdentifierBox from './ui/ReportIdentifierBox.jsx';

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+65', label: 'Singapore (+65)' },
];

export default function PhoneCheckerView() {
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCopySummary = async () => {
    if (!result) return;
    const summary = [
      'BEWARE AI — Phone Verification Summary',
      `Number: ${result.normalizedNumber}`,
      `Outcome: ${result.verificationOutcome}`,
      `Classification: ${result.officialHelpline || 'Standard Telecom Number (Unverified Owner)'}`,
      `Reported Matches: ${result.matchCount}`,
      `Checked At: ${new Date(result.checkedAt).toLocaleString()}`,
      'Note: Caller IDs can be spoofed. Verify independently via official channels.',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleVerify = async (e, overridePhone = null) => {
    e?.preventDefault();
    const raw = overridePhone ?? phoneInput;
    setError('');
    setResult(null);

    const local = validatePhoneNumber(raw, countryCode);
    if (!local.valid) {
      setError(local.error);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: raw, countryCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not check phone number.');
      } else {
        setResult(data);
      }
    } catch {
      setResult({
        checkedAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        normalizedNumber: local.normalized,
        countryCode: local.countryCode,
        officialHelpline: local.officialHelpline,
        validationNotes: local.notes,
        verificationOutcome: local.officialHelpline
          ? 'OFFICIAL_PUBLIC_HELPLINE'
          : 'NO_MATCH_UNABLE_TO_VERIFY',
        matchCount: 0,
        reportedMatches: [],
        sourceAttribution: [
          {
            source: 'Local E.164 & Helpline Directory',
            status: 'Completed (Server unreachable)',
            detail: 'Validated number structure locally.',
          },
        ],
        disclaimer:
          'BEWARE AI never makes unsupported accusations against private phone numbers. Caller IDs can be spoofed.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="cyber-surface rounded-2xl p-6">
        <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
          CORE MODULE 05 // PHONE NUMBER CHECKER
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
          Inspect a suspicious caller or WhatsApp number
        </h2>
        <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
          Validates country-code E.164 structure, identifies official Indian emergency helplines, and checks authorized threat intelligence where configured—without making unsupported accusations.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[#9DB0CE]">Quick Examples:</span>
          <button
            type="button"
            onClick={() => {
              setPhoneInput('1930');
              handleVerify(null, '1930');
            }}
            className="rounded-lg border border-white/15 bg-[#111C33] px-3 py-1.5 text-[11px] text-[#E6ECF8] transition hover:border-[#2E7BFF]"
          >
            Official Cyber Helpline (1930)
          </button>
          <button
            type="button"
            onClick={() => {
              setCountryCode('+91');
              setPhoneInput('+91 9876543210');
              handleVerify(null, '+91 9876543210');
            }}
            className="rounded-lg border border-white/15 bg-[#111C33] px-3 py-1.5 text-[11px] text-[#E6ECF8] transition hover:border-[#2E7BFF]"
          >
            Demo Mobile (+91 98765 43210)
          </button>
        </div>

        <form onSubmit={handleVerify} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            aria-label="Country code"
            className="rounded-xl border border-white/15 bg-[#060B18] px-3.5 py-3 text-sm text-white focus:border-[#2E7BFF] focus:outline-none sm:w-44"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="Enter number with or without country code (e.g. +91 98765 43210)"
            aria-label="Phone number input"
            className="font-mono-tech flex-1 rounded-xl border border-white/15 bg-[#060B18] px-4 py-3 text-sm text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
          />

          <button
            type="submit"
            disabled={loading || !phoneInput.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7BFF] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SearchCheck className="h-4 w-4" />}
            <span>Check Number</span>
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-3 rounded-lg border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-4 py-2.5 text-xs text-[#FF7875]">
            {error}
          </p>
        )}
      </section>

      {result && (
        <section className="cyber-surface space-y-5 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            {result.verificationOutcome === 'OFFICIAL_PUBLIC_HELPLINE' ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/45 bg-[#22C55E]/15 px-3 py-1.5 text-xs font-bold text-[#4ADE80]">
                <ShieldCheck className="h-4 w-4" />
                <span>OFFICIAL PUBLIC HELPLINE</span>
              </span>
            ) : result.verificationOutcome === 'REPORTED_MATCH' ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF4D4F]/45 bg-[#FF4D4F]/15 px-3 py-1.5 text-xs font-bold text-[#FF7875]">
                <ShieldAlert className="h-4 w-4" />
                <span>REPORTED MATCH FOUND</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E7BFF]/45 bg-[#2E7BFF]/15 px-3 py-1.5 text-xs font-bold text-[#5496FF]">
                <HelpCircle className="h-4 w-4" />
                <span>NO THREAT MATCH — UNABLE TO VERIFY CALLER IDENTITY</span>
              </span>
            )}

            <div className="flex items-center gap-3 text-[11px] text-[#9DB0CE]">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#5496FF]" />
                <span>Checked: {new Date(result.checkedAt).toLocaleString()}</span>
              </div>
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Normalized Number</p>
              <p className="font-mono-tech mt-1 flex items-center gap-2 text-base font-bold text-white">
                <Phone className="h-4 w-4 text-[#5496FF]" />
                <span>{result.normalizedNumber}</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Classification</p>
              <p className="mt-1 text-xs font-semibold text-white">
                {result.officialHelpline || 'Standard Telecom Number (Unverified Owner)'}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Reported Matches</p>
              <p className="mt-1 text-base font-bold text-white">{result.matchCount}</p>
            </div>
          </div>

          {result.validationNotes?.length > 0 && (
            <ul className="space-y-2 rounded-xl border border-white/10 bg-[#111C33] p-4 text-xs text-[#F4F7FC]">
              {result.validationNotes.map((note, idx) => (
                <li key={idx}>• {note}</li>
              ))}
            </ul>
          )}

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Database className="h-3.5 w-3.5 text-[#5496FF]" />
              <span>Source Attribution</span>
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {result.sourceAttribution?.map((s, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-[#111C33] p-3.5">
                  <p className="text-xs font-bold text-white">{s.source}</p>
                  <p className="mt-1 text-[11px] font-semibold text-[#5496FF]">{s.status}</p>
                  <p className="mt-1 text-[11px] text-[#9DB0CE]">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#FF7A2F]/35 bg-[#FF7A2F]/10 p-4 text-xs text-[#F4F7FC]">
            <strong className="text-[#FF9D66]">Non-Accusation Policy: </strong>
            {result.disclaimer}
          </div>
        </section>
      )}

      <ReportIdentifierBox
        identifierType="phone"
        identifierValue={phoneInput}
        label="phone number"
      />
    </div>
  );
}
