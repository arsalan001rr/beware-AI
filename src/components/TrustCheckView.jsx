import { useState, useRef } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
  SearchCheck,
  Upload,
  X,
  Image as ImageIcon,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Lock,
  CheckCircle2,
  XCircle,
  Mic,
  Cpu,
  WifiOff,
  RotateCcw,
} from 'lucide-react';
import {
  TRUSTCHECK_PRESETS,
  evaluateTrustCheckFallback,
} from '../utils/trustCheckFallback.js';

const EMPTY_FIELDS = {
  callerName: '',
  organisationName: '',
  phoneNumber: '',
  department: '',
  reason: '',
  askedToDo: '',
  websiteOrEmail: '',
  summary: '',
};

const SAFE_RESPONSE_TEXT =
  "Thank you for contacting me. I will independently verify this request using your organisation's official contact details before proceeding.";

const STATUS_STYLES = {
  GREEN: {
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/10',
    badge: 'bg-emerald-500 text-slate-950',
    text: 'text-emerald-200',
    Icon: ShieldCheck,
  },
  AMBER: {
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/10',
    badge: 'bg-amber-500 text-slate-950',
    text: 'text-amber-200',
    Icon: AlertTriangle,
  },
  RED: {
    border: 'border-rose-500/40',
    bg: 'bg-rose-500/10',
    badge: 'bg-rose-500 text-white',
    text: 'text-rose-200',
    Icon: ShieldAlert,
  },
  GREY: {
    border: 'border-slate-500/40',
    bg: 'bg-slate-500/10',
    badge: 'bg-slate-400 text-slate-950',
    text: 'text-slate-200',
    Icon: HelpCircle,
  },
};

export default function TrustCheckView({ mode = 'auto', model = 'gemini-2.5-flash', onAskPauseAi }) {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [activePreset, setActivePreset] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [imageError, setImageError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [fallbackNote, setFallbackNote] = useState('');
  const [copiedSafeReply, setCopiedSafeReply] = useState(false);
  const fileRef = useRef(null);

  const updateField = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setActivePreset(null);
  };

  const handleImageSelect = (file) => {
    setImageError('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setImageError('Please select a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Screenshot must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImageData({
        preview: dataUrl,
        base64: dataUrl.includes(',') ? dataUrl.split(',')[1] : '',
        mimeType: file.type,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleVerify = async (e) => {
    e?.preventDefault();
    const hasAnyInput =
      Object.values(fields).some((v) => v.trim().length > 0) ||
      Boolean(imageData?.base64);
    if (!hasAnyInput) return;

    setIsVerifying(true);
    setFallbackNote('');

    if (mode === 'offline') {
      const localRes = evaluateTrustCheckFallback(fields);
      setResult(localRes);
      setIsVerifying(false);
      return;
    }

    try {
      const res = await fetch('/api/trustcheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          imageBase64: imageData?.base64 || '',
          imageMimeType: imageData?.mimeType || '',
          model,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Server verification unavailable.');
      }
      setResult(data);
    } catch (err) {
      const localRes = evaluateTrustCheckFallback(fields);
      setResult(localRes);
      setFallbackNote(
        `${err?.message || 'Gemini unavailable.'} Showing Offline Directory & Rule-Based Assessment.`
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCopySafeResponse = async () => {
    try {
      await navigator.clipboard.writeText(SAFE_RESPONSE_TEXT);
      setCopiedSafeReply(true);
      setTimeout(() => setCopiedSafeReply(false), 2000);
    } catch {
      setCopiedSafeReply(false);
    }
  };

  const style = result ? STATUS_STYLES[result.status] || STATUS_STYLES.AMBER : null;
  const StatusIcon = style?.Icon;

  return (
    <div className="page-enter space-y-6">
      {/* Intro Banner */}
      <section className="cyber-surface rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#19D3B4]/35 bg-[#19D3B4]/10 px-3 py-1 text-xs font-bold text-[#19D3B4]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>TrustCheck AI • Genuine Contact Verification</span>
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-white sm:text-2xl">
              TrustCheck AI — Is This Contact Genuine?
            </h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Enter details about an incoming caller, bank, business, or government official. TrustCheck separates unverified claims from official evidence so you never trust a spoofed caller ID.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-[#080F1C] px-4 py-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#19D3B4]/15 text-[#19D3B4]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Independent Check</p>
              <p className="text-[11px] text-slate-400">
                Never trusts caller ID alone
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Test Scenarios */}
      <section className="cyber-surface rounded-2xl p-5 sm:p-6">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Test a realistic scenario:
        </p>
        <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TRUSTCHECK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setFields(preset.fields);
                setActivePreset(preset.id);
              }}
              className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                activePreset === preset.id
                  ? 'border-[#19D3B4]/60 bg-[#19D3B4]/15 text-white'
                  : 'border-white/10 bg-[#080F1C] text-slate-300 hover:border-[#19D3B4]/40 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Contact Input Form */}
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Caller Name
              </label>
              <input
                type="text"
                value={fields.callerName}
                onChange={(e) => updateField('callerName', e.target.value)}
                placeholder="e.g. Rajesh Sharma / Inspector Singh"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Organisation Claimed
              </label>
              <input
                type="text"
                value={fields.organisationName}
                onChange={(e) => updateField('organisationName', e.target.value)}
                placeholder="e.g. SBI, HDFC Bank, CBI, TRAI"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Phone Number
              </label>
              <input
                type="text"
                value={fields.phoneNumber}
                onChange={(e) => updateField('phoneNumber', e.target.value)}
                placeholder="e.g. 18001234 or +91-98XXXXXXXX"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Claimed Department / Designation
              </label>
              <input
                type="text"
                value={fields.department}
                onChange={(e) => updateField('department', e.target.value)}
                placeholder="e.g. KYC Team, Fraud Desk, Cyber Cell"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Website or Email Address (optional)
              </label>
              <input
                type="text"
                value={fields.websiteOrEmail}
                onChange={(e) => updateField('websiteOrEmail', e.target.value)}
                placeholder="e.g. sbi.co.in or support@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Reason for Call
              </label>
              <input
                type="text"
                value={fields.reason}
                onChange={(e) => updateField('reason', e.target.value)}
                placeholder="e.g. Card upgrade, KYC expiry, arrest threat"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                What is the caller asking you to do?
              </label>
              <textarea
                rows={3}
                value={fields.askedToDo}
                onChange={(e) => updateField('askedToDo', e.target.value)}
                placeholder="e.g. Share OTP, pay verification fee, stay on video call..."
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] p-3 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div className="lg:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Optional Conversation Summary
              </label>
              <textarea
                rows={3}
                value={fields.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                placeholder="Any extra context (never type your OTP, PIN, or password)..."
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] p-3 text-sm text-white placeholder-slate-500 focus:border-[#19D3B4]/70 focus:outline-none"
              />
            </div>

            <div className="flex flex-col lg:col-span-4">
              <span className="mb-1 block text-xs font-semibold text-slate-300">
                Caller Screenshot (optional)
              </span>
              {!imageData ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#080F1C] p-3 text-center">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageSelect(f);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#142238] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#19D3B4]/50"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#19D3B4]" />
                    <span>Upload Screenshot</span>
                  </button>
                  <p className="mt-1 text-[11px] text-slate-500">
                    PNG, JPG, WEBP up to 5 MB
                  </p>
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080F1C] p-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ImageIcon className="h-5 w-5 shrink-0 text-[#19D3B4]" />
                    <span className="truncate text-xs text-white">
                      {imageData.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImageData(null)}
                    className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                    aria-label="Remove screenshot"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              {imageError && (
                <p className="mt-1 text-xs text-rose-400">{imageError}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={isVerifying}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#19D3B4] px-5 py-3.5 text-sm font-bold text-[#080F1C] transition hover:bg-[#2be4c5] disabled:opacity-60"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Contact Evidence...</span>
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" />
                  <span>Analyze Contact</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setFields(EMPTY_FIELDS);
                setActivePreset(null);
                setImageData(null);
                setResult(null);
                setFallbackNote('');
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#101B2C] px-4 py-3.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <Lock className="h-3.5 w-3.5 text-[#19D3B4]" />
            <span>
              Never enter OTPs, passwords, UPI PINs, or bank credentials. TrustCheck never accesses your call logs or contacts.
            </span>
          </p>
        </form>
      </section>

      {/* Animated Verification Progress */}
      {isVerifying && (
        <section className="cyber-surface animate-pulse rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#19D3B4]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Checking official organisation records &amp; impersonation patterns...</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 rounded-full bg-[#19D3B4]" />
          </div>
        </section>
      )}

      {/* Verification Result Dashboard */}
      {!isVerifying && result && style && (
        <section className="cyber-surface page-enter space-y-5 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080F1C] px-3 py-1 text-xs font-semibold text-slate-200">
              {result.engine === 'gemini' ? (
                <>
                  <Cpu className="h-3.5 w-3.5 text-[#19D3B4]" />
                  <span>Gemini AI + Grounding ({result.model})</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                  <span>Offline Directory &amp; Rule Assessment</span>
                </>
              )}
            </span>

            <span className="text-xs text-slate-400">
              Checked: {new Date(result.verificationDate).toLocaleString()}
            </span>
          </div>

          {fallbackNote && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
              <strong>Note:</strong> {fallbackNote}
            </div>
          )}

          {/* Status Banner + Separate Risk Score */}
          <div className={`rounded-2xl border p-5 ${style.border} ${style.bg}`}>
            <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex items-start gap-3">
                  <div className={`rounded-xl p-2.5 ${style.badge}`}>
                    <StatusIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}>
                      {result.statusLabel}
                    </span>
                    <h3 className={`mt-2 text-lg font-extrabold sm:text-xl ${style.text}`}>
                      {result.statusHeadline}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-200">
                      {result.assessmentSummary}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Organisation Claimed:{' '}
                      <strong className="text-white">{result.organisationClaimed}</strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#080F1C] p-4 lg:col-span-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Scam Risk Score (Separate from Identity)
                </p>
                <p className="mt-1 text-3xl font-extrabold text-white">
                  {result.riskScore}
                  <span className="text-base font-normal text-slate-400">/100</span>
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                  A low scam-risk score does not prove identity. Always verify via official channels.
                </p>
              </div>
            </div>
          </div>

          {/* Verified vs Not Verified Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#080F1C] p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>Details Independently Verified</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                {result.detailsIndependentlyVerified.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080F1C] p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-300">
                <XCircle className="h-4 w-4" />
                <span>Details Not Verified</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                {result.detailsNotVerified.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Evidence, Suspicious Indicators & Official Sources */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-white/10 bg-[#080F1C] p-4">
              <div>
                <h4 className="mb-2 text-sm font-bold text-white">
                  Evidence Supporting Assessment
                </h4>
                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {result.evidenceSupportingAssessment.map((ev, i) => (
                    <li key={i}>• {ev}</li>
                  ))}
                </ul>
              </div>

              {result.suspiciousIndicators?.length > 0 && (
                <div className="border-t border-white/10 pt-3">
                  <h4 className="mb-2 text-sm font-bold text-rose-300">
                    Suspicious Indicators
                  </h4>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-rose-200 sm:text-sm">
                    {result.suspiciousIndicators.map((ind, i) => (
                      <li key={i}>• {ind}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-xl border border-white/10 bg-[#080F1C] p-4">
              <h4 className="text-sm font-bold text-[#19D3B4]">
                Official Verification Sources
              </h4>
              {result.officialSources?.length > 0 ? (
                <div className="space-y-2.5">
                  {result.officialSources.map((src, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-white/10 bg-[#101B2C] p-3 text-xs"
                    >
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#19D3B4] hover:underline"
                      >
                        <span>{src.title || src.url}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      {src.verifiedDetail && (
                        <p className="mt-1 text-slate-300">{src.verifiedDetail}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Not independently verified. Always look up the organisation&apos;s official website or helpline printed on your bank card/statement.
                </p>
              )}
            </div>
          </div>

          {/* Recommended Safe Actions & Copyable Safe Response */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#080F1C] p-4">
              <h4 className="mb-2.5 text-sm font-bold text-white">
                Recommended Next Actions
              </h4>
              <ol className="space-y-2 text-sm text-slate-300">
                {result.recommendedActions.map((act, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#19D3B4]/20 text-xs font-bold text-[#19D3B4]">
                      {i + 1}
                    </span>
                    <span>{act}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#19D3B4]/30 bg-[#19D3B4]/10 p-4">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white">
                    Copyable Safe Response
                  </h4>
                  <button
                    type="button"
                    onClick={handleCopySafeResponse}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#080F1C] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#101B2C]"
                  >
                    {copiedSafeReply ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Reply</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm italic leading-relaxed text-slate-200">
                  &ldquo;{SAFE_RESPONSE_TEXT}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={onAskPauseAi}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#19D3B4] px-4 py-2.5 text-xs font-bold text-[#080F1C] transition hover:bg-[#2be4c5]"
              >
                <Mic className="h-4 w-4" />
                <span>Ask BEWARE AI About This Contact</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
