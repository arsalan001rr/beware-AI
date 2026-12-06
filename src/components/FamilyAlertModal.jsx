import { useState, useEffect } from 'react';
import { X, Users, Copy, Check, MessageSquare, Send } from 'lucide-react';

function buildAlertDraft(result, originalMessage, familyContact) {
  const contactGreeting = familyContact?.name
    ? `Hi ${familyContact.name},`
    : 'Hi,';
  const snippet = originalMessage
    ? originalMessage.trim().slice(0, 180) + (originalMessage.trim().length > 180 ? '...' : '')
    : '(Screenshot attached)';

  return [
    `${contactGreeting} I just received a suspicious message and checked it on BEWARE AI.`,
    '',
    `Risk Level: ${result?.riskLevel || 'SUSPICIOUS'} (${result?.riskScore ?? '--'}/100)`,
    `Type: ${result?.scamType || 'Possible Scam'}`,
    `Message snippet: "${snippet}"`,
    '',
    'I am pausing and NOT sending money or sharing OTPs. Can you please double-check this with me?',
  ].join('\n');
}

export default function FamilyAlertModal({
  onClose,
  result,
  originalMessage,
  familyContact,
}) {
  const [alertText, setAlertText] = useState(() =>
    buildAlertDraft(result, originalMessage, familyContact)
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cleanPhone = (familyContact?.phone || '').replace(/[^\d+]/g, '');
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone.replace(/^\+/, '')}?text=${encodeURIComponent(alertText)}`
    : `https://wa.me/?text=${encodeURIComponent(alertText)}`;
  const smsUrl = cleanPhone
    ? `sms:${cleanPhone}?body=${encodeURIComponent(alertText)}`
    : `sms:?body=${encodeURIComponent(alertText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(alertText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-alert-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="cyber-surface w-full max-w-lg rounded-2xl p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 id="family-alert-title" className="text-lg font-bold text-white">
                Alert a Trusted Family Member
              </h3>
              <p className="text-xs text-slate-400">
                Scammers want you to stay silent. Share this first before acting.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close family alert modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {familyContact?.name || familyContact?.phone ? (
          <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            Sending to saved contact:{' '}
            <strong>{familyContact.name || 'Family Contact'}</strong>
            {familyContact.phone ? ` (${familyContact.phone})` : ''}
          </div>
        ) : (
          <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
            Tip: You can save a default family contact name and phone number in{' '}
            <strong className="text-slate-200">Settings</strong>.
          </div>
        )}

        <label
          htmlFor="family-alert-textarea"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
        >
          Alert message (you can edit it):
        </label>
        <textarea
          id="family-alert-textarea"
          rows={7}
          value={alertText}
          onChange={(e) => setAlertText(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#070b0a] p-3 text-sm leading-relaxed text-slate-100 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-300">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Alert</span>
              </>
            )}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <Send className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>

          <a
            href={smsUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Send SMS</span>
          </a>
        </div>
      </div>
    </div>
  );
}
