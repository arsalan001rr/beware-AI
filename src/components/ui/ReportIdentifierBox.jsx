import { useState } from 'react';
import { Flag, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const DEFAULT_CATEGORIES = [
  'UPI / Payment Fraud',
  'QR Code Scam',
  'Phishing / Fake Website',
  'Fake Bank / KYC Call',
  'Digital Arrest Extortion',
  'Family Impersonation Scam',
  'Fake Customer Support',
];

/** Reusable moderated suspect-identifier submission drawer for BEWARE AI checkers. */
export default function ReportIdentifierBox({
  identifierType,
  identifierValue,
  ifscValue,
  label = 'identifier',
}) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [summary, setSummary] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (!String(identifierValue || '').trim()) {
      setFeedback({ type: 'error', text: `Please enter a ${label} above before submitting a report.` });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/admin?action=submit-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifierType,
          identifier: identifierValue,
          ifsc: ifscValue || undefined,
          category,
          summary: summary.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Unable to submit report.' });
      } else {
        setFeedback({ type: 'success', text: data.message });
        setSummary('');
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Server unreachable right now. For active cyber fraud, call 1930 or report at cybercrime.gov.in.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0B1325] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-white">
            Encountered a suspicious {label}?
          </p>
          <p className="text-xs text-[#9DB0CE]">
            Submit it to BEWARE AI&apos;s moderated suspect registry (distinct from official 1930 / cybercrime.gov.in filing).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF7A2F]/45 bg-[#FF7A2F]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FF9D66] transition hover:bg-[#FF7A2F] hover:text-black"
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{open ? 'Close Report Form' : `Report Suspect ${label}`}</span>
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Report scam category"
              className="rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white focus:border-[#2E7BFF] focus:outline-none"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
            <p className="flex items-center text-[11px] text-[#9DB0CE]">
              {label}:{' '}
              <strong className="font-mono-tech ml-1 truncate text-white">
                {String(identifierValue || '').trim() || `Enter ${label} above first`}
              </strong>
            </p>
          </div>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Optional description of what happened (never include OTPs, UPI PINs, or banking passwords)."
            aria-label="Report incident description (optional)"
            className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
          />
          <p className="text-[10px] text-[#9DB0CE]">
            By submitting, you consent to moderation storage of this reported identifier (bank accounts are SHA-256 hashed only). Never submit personal secrets.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF7A2F] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-orange-400 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{busy ? 'Submitting...' : 'Submit for Moderation'}</span>
            </button>
            {feedback.text && (
              <p
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`inline-flex items-center gap-1.5 text-xs ${
                  feedback.type === 'error' ? 'text-[#FF7875]' : 'text-[#4ADE80]'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
