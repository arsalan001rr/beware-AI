import { useState } from 'react';
import {
  QrCode,
  Landmark,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
  SearchCheck,
  Clock,
  Lock,
  Loader2,
  Database,
  Flag,
  CheckCircle2,
} from 'lucide-react';
import { validateUpiId, validateBankAccount, validateIfsc } from '../utils/validators.js';

const DEMO_UPI_EXAMPLES = [
  { id: 'demo-kyc', label: 'Demo Pattern: Suspicious KYC VPA', value: 'sbi.kyc.refund-verify@okaxis' },
  { id: 'demo-regular', label: 'Demo Format: Standard Personal VPA', value: 'rahul.sharma@okicici' },
];

const DEMO_BANK_EXAMPLES = [
  { id: 'demo-sbi', label: 'Demo IFSC: SBI Main Branch', account: '30981234567', ifsc: 'SBIN0000691' },
  { id: 'demo-hdfc', label: 'Demo IFSC: HDFC Mumbai', account: '50100123456789', ifsc: 'HDFC0000240' },
];

export default function UpiBankCheckerView({ initialTab = 'upi' }) {
  const [tab, setTab] = useState(initialTab === 'bank' ? 'bank' : 'upi');

  // UPI Checker State
  const [upiInput, setUpiInput] = useState('');
  const [upiResult, setUpiResult] = useState(null);
  const [upiError, setUpiError] = useState('');
  const [upiLoading, setUpiLoading] = useState(false);

  // Bank Checker State
  const [accountInput, setAccountInput] = useState('');
  const [ifscInput, setIfscInput] = useState('');
  const [bankResult, setBankResult] = useState(null);
  const [bankError, setBankError] = useState('');
  const [bankLoading, setBankLoading] = useState(false);

  // Community Report Drawer
  const [showReport, setShowReport] = useState(false);
  const [reportSummary, setReportSummary] = useState('');
  const [reportCategory, setReportCategory] = useState('UPI / Payment Fraud');
  const [reportFeedback, setReportFeedback] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  const handleCheckUpi = async (e, overrideVal = null) => {
    e?.preventDefault();
    const target = overrideVal ?? upiInput;
    setUpiError('');
    setUpiResult(null);

    const local = validateUpiId(target);
    if (!local.valid) {
      setUpiError(local.error);
      return;
    }

    setUpiLoading(true);
    try {
      const res = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkType: 'upi', upiId: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUpiError(data.error || 'Could not check UPI ID.');
      } else {
        setUpiResult(data);
      }
    } catch {
      // Offline / unreachable local format fallback
      setUpiResult({
        checkType: 'upi',
        checkedAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        identifier: local.normalized,
        formatValid: true,
        pspProvider: local.pspProvider,
        bankName: local.bankName,
        upiApp: local.upiApp,
        handleType: local.handleType,
        handleRecognized: local.handleRecognized,
        handle: `@${local.handle}`,
        linkedAccountDetails: {
          sponsorPspBank: local.bankName,
          upiApp: local.upiApp,
          accountHolderName: 'Unavailable (Protected by NPCI Privacy)',
          linkedBankAccountNumber: 'Unavailable (Private Bank Data Never Exposed)',
          ifscAndBranch: 'Unavailable via public VPA lookup',
          note: 'A UPI handle identifies the Sponsor PSP Bank routing the VPA—not necessarily the holder’s underlying bank account. Under NPCI/RBI rules, no public website can retrieve private account numbers, IFSCs, or holder names from a UPI ID.',
          howToVerifyInApp:
            'Open your official UPI app (BHIM, Google Pay, PhonePe, or Paytm), paste the UPI ID to view the NPCI-verified Legal Banking Name on screen—and do NOT enter your UPI PIN or press Pay.',
        },
        suspiciousKeywords: local.suspiciousKeywords,
        validationNotes: local.notes,
        verificationOutcome:
          local.suspiciousKeywords.length > 0
            ? 'SUSPICIOUS_PATTERN_UNVERIFIED'
            : 'NO_LOCAL_MATCH_UNABLE_TO_VERIFY',
        matchCount: 0,
        reportedMatches: [],
        sourceAttribution: [
          {
            source: 'BEWARE AI Browser Syntax Check',
            status: 'Completed (Server unreachable)',
            detail: 'Format and PSP handle checked locally in your browser.',
          },
          {
            source: 'NPCI / I4C National Registry',
            status: 'Unavailable',
            detail: 'External verification is unavailable.',
          },
        ],
        safetyWarning:
          'A "No Match" result does NOT mean this UPI ID is safe. Always verify the banking name shown in your UPI app before paying.',
      });
    } finally {
      setUpiLoading(false);
    }
  };

  const handleCheckBank = async (e, overrideAcc = null, overrideIfsc = null) => {
    e?.preventDefault();
    const acc = overrideAcc ?? accountInput;
    const ifsc = overrideIfsc ?? ifscInput;
    setBankError('');
    setBankResult(null);

    const accVal = validateBankAccount(acc);
    if (!accVal.valid) {
      setBankError(accVal.error);
      return;
    }

    if (ifsc.trim()) {
      const ifscVal = validateIfsc(ifsc);
      if (!ifscVal.valid) {
        setBankError(ifscVal.error);
        return;
      }
    }

    setBankLoading(true);
    try {
      const res = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkType: 'bank',
          accountNumber: acc,
          ifsc: ifsc.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBankError(data.error || 'Could not validate bank details.');
      } else {
        setBankResult(data);
      }
    } catch {
      const ifscVal = ifsc.trim() ? validateIfsc(ifsc) : null;
      setBankResult({
        checkType: 'bank',
        checkedAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        maskedAccount: accVal.masked,
        accountLength: accVal.length,
        accountFormatValid: true,
        ifsc: ifscVal?.normalized || null,
        ifscValid: ifscVal ? ifscVal.valid : null,
        ifscDetails: null,
        knownBankPrefix: ifscVal?.knownBankPrefix || null,
        verificationOutcome: 'NO_LOCAL_MATCH_UNABLE_TO_VERIFY',
        matchCount: 0,
        reportedMatches: [],
        sourceAttribution: [
          {
            source: 'Browser Format Validator',
            status: 'Completed (Server unreachable)',
            detail: `Account masked (${accVal.masked}). No raw account digits stored.`,
          },
        ],
        limitations:
          'Unable to reach IFSC directory or suspect registry. Never assume an account is verified without official bank confirmation.',
      });
    } finally {
      setBankLoading(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setReportFeedback('');
    const identifier = tab === 'upi' ? upiInput : accountInput;
    if (!identifier.trim() || !reportSummary.trim()) {
      setReportFeedback('Enter the identifier above and describe what happened.');
      return;
    }
    setReportBusy(true);
    try {
      const res = await fetch('/api/admin?action=submit-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifierType: tab === 'upi' ? 'upi' : 'bank',
          identifier,
          ifsc: tab === 'bank' ? ifscInput : undefined,
          category: reportCategory,
          summary: reportSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReportFeedback(data.error || 'Unable to submit report.');
      } else {
        setReportFeedback(data.message);
        setReportSummary('');
      }
    } catch {
      setReportFeedback('Server unreachable right now. For financial fraud, please report directly on cybercrime.gov.in or call 1930.');
    } finally {
      setReportBusy(false);
    }
  };

  const outcomeBadge = (outcome) => {
    if (outcome === 'REPORTED_MATCH') {
      return {
        label: 'REPORTED MATCH FOUND',
        cls: 'border-[#FF4D4F]/50 bg-[#FF4D4F]/15 text-[#FF7875]',
        Icon: ShieldAlert,
      };
    }
    if (outcome === 'SUSPICIOUS_PATTERN_UNVERIFIED') {
      return {
        label: 'SUSPICIOUS PATTERN — UNVERIFIED',
        cls: 'border-[#FF7A2F]/50 bg-[#FF7A2F]/15 text-[#FF9D66]',
        Icon: AlertTriangle,
      };
    }
    return {
      label: 'NO LOCAL MATCH — UNABLE TO INDEPENDENTLY VERIFY',
      cls: 'border-[#2E7BFF]/45 bg-[#2E7BFF]/15 text-[#5496FF]',
      Icon: HelpCircle,
    };
  };

  return (
    <div className="space-y-6">
      {/* Safety Guarantee Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2E7BFF]/30 bg-[#0B1325] px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#5496FF]" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              Zero Secrets Policy — Signature Payment Safety Check
            </p>
            <p className="mt-0.5 text-xs text-[#9DB0CE]">
              BEWARE AI never asks for your UPI PIN, OTP, ATM PIN, banking password, or CVV, and does not claim direct NPCI, RBI, or private bank database access.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setTab('upi')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              tab === 'upi'
                ? 'bg-[#2E7BFF] text-white'
                : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:text-white'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>UPI ID Checker</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('bank')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              tab === 'bank'
                ? 'bg-[#2E7BFF] text-white'
                : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:text-white'
            }`}
          >
            <Landmark className="h-3.5 w-3.5" />
            <span>Bank &amp; IFSC Checker</span>
          </button>
        </div>
      </div>

      {/* TAB A: UPI ID CHECKER */}
      {tab === 'upi' && (
        <div className="space-y-6">
          <section className="cyber-surface rounded-2xl p-6">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
              CORE MODULE 01 // UPI ID VERIFICATION
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              Check a UPI ID before sending money
            </h2>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
              Validate VPA format, identify the issuing PSP bank handle, inspect impersonation keywords, and search authorized moderated reports with source attribution.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#9DB0CE]">Demo Format Tests:</span>
              {DEMO_UPI_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setUpiInput(ex.value);
                    handleCheckUpi(null, ex.value);
                  }}
                  className="rounded-lg border border-white/15 bg-[#111C33] px-3 py-1.5 text-[11px] text-[#E6ECF8] transition hover:border-[#2E7BFF]"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleCheckUpi} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={upiInput}
                onChange={(e) => setUpiInput(e.target.value)}
                placeholder="Enter UPI ID (e.g. merchant@okaxis or name@ybl)"
                aria-label="UPI ID input"
                className="font-mono-tech flex-1 rounded-xl border border-white/15 bg-[#060B18] px-4 py-3 text-sm text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none focus:ring-2 focus:ring-[#2E7BFF]/25"
              />
              <button
                type="submit"
                disabled={upiLoading || !upiInput.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7BFF] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF] disabled:opacity-50"
              >
                {upiLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SearchCheck className="h-4 w-4" />
                )}
                <span>Verify UPI ID</span>
              </button>
            </form>

            {upiError && (
              <p role="alert" className="mt-3 rounded-lg border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-4 py-2.5 text-xs text-[#FF7875]">
                {upiError}
              </p>
            )}
          </section>

          {upiResult && (() => {
            const badge = outcomeBadge(upiResult.verificationOutcome);
            const BadgeIcon = badge.Icon;
            return (
              <section className="cyber-surface space-y-5 rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${badge.cls}`}>
                      <BadgeIcon className="h-4 w-4" />
                      <span>{badge.label}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9DB0CE]">
                    <Clock className="h-3.5 w-3.5 text-[#5496FF]" />
                    <span>Checked: {new Date(upiResult.checkedAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Validated UPI ID</p>
                    <p className="font-mono-tech mt-1 break-all text-sm font-bold text-white">{upiResult.identifier}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Sponsor PSP Bank</p>
                    <p className="mt-1 text-sm font-bold text-[#5496FF]">
                      {upiResult.bankName || upiResult.pspProvider}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">UPI App / Handle Type</p>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {upiResult.upiApp || 'Standard PSP'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9DB0CE]">
                      {upiResult.handleType || upiResult.handle}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Registry Last Updated</p>
                    <p className="mt-1 text-xs text-white">{new Date(upiResult.lastUpdated).toLocaleString()}</p>
                  </div>
                </div>

                {/* Linked Bank Account Details & NPCI Boundary Card */}
                {upiResult.linkedAccountDetails && (
                  <div className="rounded-2xl border border-[#2E7BFF]/30 bg-[#060B18] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                        <Landmark className="h-4 w-4 text-[#5496FF]" />
                        <span>UPI-Linked Bank &amp; Account Details</span>
                      </div>
                      <span className="rounded bg-[#2E7BFF]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5496FF]">
                        NPCI Privacy Protected
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      <div className="rounded-xl border border-white/10 bg-[#0B1325] p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">
                          Sponsor Bank (via {upiResult.handle})
                        </p>
                        <p className="mt-1 font-bold text-[#5496FF]">
                          {upiResult.linkedAccountDetails.sponsorPspBank}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0B1325] p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">
                          Account Holder / Account No. / IFSC
                        </p>
                        <p className="mt-1 font-semibold text-[#FF9D66]">
                          {upiResult.linkedAccountDetails.accountHolderName}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#9DB0CE]">
                      {upiResult.linkedAccountDetails.note}
                    </p>
                    <div className="mt-3 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-3 text-xs text-[#F4F7FC]">
                      <strong className="text-[#4ADE80]">How to verify the exact linked account name safely: </strong>
                      {upiResult.linkedAccountDetails.howToVerifyInApp}
                    </div>
                  </div>
                )}

                {upiResult.validationNotes?.length > 0 && (
                  <div className="rounded-xl border border-[#FF7A2F]/35 bg-[#FF7A2F]/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FF9D66]">
                      Pattern &amp; Handle Observations
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#F4F7FC]">
                      {upiResult.validationNotes.map((n, idx) => (
                        <li key={idx}>• {n}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {upiResult.reportedMatches?.length > 0 && (
                  <div className="rounded-xl border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FF7875]">
                      Moderated Suspect Reports ({upiResult.matchCount})
                    </p>
                    <div className="mt-2 space-y-2">
                      {upiResult.reportedMatches.map((m) => (
                        <div key={m.id} className="rounded-lg border border-white/10 bg-[#060B18] p-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#FF7875]">{m.status.replace('_', ' ')} — {m.category}</span>
                            <span className="text-[10px] text-[#9DB0CE]">{new Date(m.reportedAt).toLocaleDateString()}</span>
                          </div>
                          <p className="mt-1 text-[#E6ECF8]">{m.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Source Attribution */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <Database className="h-3.5 w-3.5 text-[#5496FF]" />
                    <span>Source Attribution &amp; Verification Scope</span>
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {upiResult.sourceAttribution?.map((src, i) => (
                      <div key={i} className="rounded-xl border border-white/10 bg-[#111C33] p-3.5">
                        <p className="text-xs font-bold text-white">{src.source}</p>
                        <p className="mt-1 text-[11px] font-semibold text-[#5496FF]">{src.status}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#9DB0CE]">{src.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#FF4D4F]/35 bg-[#FF4D4F]/10 p-4 text-xs leading-relaxed text-[#F4F7FC]">
                  <strong className="text-[#FF7875]">Important Safety Notice: </strong>
                  {upiResult.safetyWarning}
                </div>
              </section>
            );
          })()}
        </div>
      )}

      {/* TAB B: BANK ACCOUNT & IFSC CHECKER */}
      {tab === 'bank' && (
        <div className="space-y-6">
          <section className="cyber-surface rounded-2xl p-6">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
              CORE MODULE 02 // BANK ACCOUNT &amp; IFSC VERIFICATION
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              Validate Bank Account Format &amp; IFSC Branch
            </h2>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
              Account numbers are masked immediately and checked only via cryptographic SHA-256 digest. IFSC codes are validated against RBI format rules and verified against the authorized public IFSC directory.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#9DB0CE]">Demo IFSC Examples:</span>
              {DEMO_BANK_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setAccountInput(ex.account);
                    setIfscInput(ex.ifsc);
                    handleCheckBank(null, ex.account, ex.ifsc);
                  }}
                  className="rounded-lg border border-white/15 bg-[#111C33] px-3 py-1.5 text-[11px] text-[#E6ECF8] transition hover:border-[#2E7BFF]"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleCheckBank} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                type="text"
                inputMode="numeric"
                value={accountInput}
                onChange={(e) => setAccountInput(e.target.value)}
                placeholder="Bank Account Number (9–18 digits, never PIN/OTP)"
                aria-label="Bank account number"
                className="font-mono-tech rounded-xl border border-white/15 bg-[#060B18] px-4 py-3 text-sm text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none sm:col-span-6"
              />
              <input
                type="text"
                value={ifscInput}
                onChange={(e) => setIfscInput(e.target.value.toUpperCase())}
                placeholder="IFSC Code (e.g. SBIN0000691)"
                aria-label="IFSC code"
                maxLength={11}
                className="font-mono-tech rounded-xl border border-white/15 bg-[#060B18] px-4 py-3 text-sm uppercase text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none sm:col-span-3"
              />
              <button
                type="submit"
                disabled={bankLoading || !accountInput.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7BFF] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF] disabled:opacity-50 sm:col-span-3"
              >
                {bankLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SearchCheck className="h-4 w-4" />
                )}
                <span>Validate &amp; Check</span>
              </button>
            </form>

            {bankError && (
              <p role="alert" className="mt-3 rounded-lg border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-4 py-2.5 text-xs text-[#FF7875]">
                {bankError}
              </p>
            )}
          </section>

          {bankResult && (() => {
            const badge = outcomeBadge(bankResult.verificationOutcome);
            const BadgeIcon = badge.Icon;
            return (
              <section className="cyber-surface space-y-5 rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${badge.cls}`}>
                    <BadgeIcon className="h-4 w-4" />
                    <span>{badge.label}</span>
                  </span>
                  <span className="text-[11px] text-[#9DB0CE]">
                    Checked: {new Date(bankResult.checkedAt).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Masked Identifier</p>
                    <p className="font-mono-tech mt-1 text-base font-bold text-white">{bankResult.maskedAccount}</p>
                    <p className="mt-1 text-[11px] text-[#22C55E]">Valid {bankResult.accountLength}-digit format</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">IFSC Validation</p>
                    <p className="font-mono-tech mt-1 text-base font-bold text-[#5496FF]">
                      {bankResult.ifsc || 'Not provided'}
                    </p>
                    <p className="mt-1 text-[11px] text-[#9DB0CE]">
                      {bankResult.ifscDetails?.bank || bankResult.knownBankPrefix || 'Enter IFSC to resolve branch'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">Private Holder Info</p>
                    <p className="mt-1 text-xs font-semibold text-white">Strictly Protected / Never Accessed</p>
                    <p className="mt-1 text-[11px] text-[#9DB0CE]">No personal account-holder details exposed.</p>
                  </div>
                </div>

                {bankResult.ifscDetails && (
                  <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4ADE80]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Verified Public Branch Metadata ({bankResult.ifscDetails.ifsc})</span>
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 text-xs text-[#F4F7FC] sm:grid-cols-2">
                      <p><strong>Bank:</strong> {bankResult.ifscDetails.bank}</p>
                      <p><strong>Branch:</strong> {bankResult.ifscDetails.branch}</p>
                      <p><strong>City / State:</strong> {[bankResult.ifscDetails.city, bankResult.ifscDetails.state].filter(Boolean).join(', ') || '—'}</p>
                      <p>
                        <strong>Rails Supported:</strong>{' '}
                        {['UPI', 'IMPS', 'NEFT', 'RTGS'].filter((r) => bankResult.ifscDetails[r.toLowerCase()]).join(', ') || 'Standard'}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white">Source Attribution</p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {bankResult.sourceAttribution?.map((src, i) => (
                      <div key={i} className="rounded-xl border border-white/10 bg-[#111C33] p-3.5">
                        <p className="text-xs font-bold text-white">{src.source}</p>
                        <p className="mt-1 text-[11px] font-semibold text-[#5496FF]">{src.status}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#9DB0CE]">{src.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#FF7A2F]/35 bg-[#FF7A2F]/10 p-4 text-xs text-[#F4F7FC]">
                  <strong className="text-[#FF9D66]">Limitations Notice: </strong>
                  {bankResult.limitations}
                </div>
              </section>
            );
          })()}
        </div>
      )}

      {/* Optional Report Suspect Identifier Drawer */}
      <div className="rounded-2xl border border-white/10 bg-[#0B1325] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-white">
              Encountered a suspicious {tab === 'upi' ? 'UPI ID' : 'bank account'}?
            </p>
            <p className="text-xs text-[#9DB0CE]">
              Submit it to BEWARE AI&apos;s moderated suspect registry (distinct from official 1930 / cybercrime.gov.in filing).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowReport((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF7A2F]/45 bg-[#FF7A2F]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FF9D66] transition hover:bg-[#FF7A2F] hover:text-black"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{showReport ? 'Close Report Form' : 'Report Suspect Identifier'}</span>
          </button>
        </div>

        {showReport && (
          <form onSubmit={handleSubmitReport} className="mt-4 space-y-3 border-t border-white/10 pt-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                aria-label="Report scam category"
                className="rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white focus:border-[#2E7BFF] focus:outline-none"
              >
                <option>UPI / Payment Fraud</option>
                <option>QR Code Scam</option>
                <option>Fake Job / Task Deposit</option>
                <option>Digital Arrest Extortion</option>
                <option>Bank Impersonation</option>
              </select>
              <p className="flex items-center text-[11px] text-[#9DB0CE]">
                Identifier from above: <strong className="ml-1 font-mono-tech text-white">{(tab === 'upi' ? upiInput : accountInput) || 'Enter identifier above first'}</strong>
              </p>
            </div>
            <textarea
              rows={2}
              value={reportSummary}
              onChange={(e) => setReportSummary(e.target.value)}
              placeholder="Briefly describe how this identifier was used (never include OTPs, PINs, or private passwords)."
              className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={reportBusy}
                className="rounded-lg bg-[#FF7A2F] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-orange-400 disabled:opacity-50"
              >
                {reportBusy ? 'Submitting...' : 'Submit for Moderation'}
              </button>
              {reportFeedback && <p className="text-xs text-[#4ADE80]">{reportFeedback}</p>}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
