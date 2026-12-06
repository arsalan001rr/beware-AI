import { useEffect, useState } from 'react';
import {
  QrCode,
  Users,
  Link2,
  ShieldCheck,
  ArrowRight,
  Plus,
  Minus,
  PhoneCall,
  ExternalLink,
  ChevronDown,
  Lock,
  AudioWaveform,
  AlertOctagon,
  Headphones,
} from 'lucide-react';
import { BrandLogo } from './ui/AxonPrimitives.jsx';

const FAQ_ITEMS = [
  {
    q: 'Does BEWARE AI have direct access to NPCI, RBI, or my bank database?',
    a: 'No. BEWARE AI is an independent cybersecurity platform and never claims direct access to NPCI, RBI, I4C, or private core bank records. Whenever an external registry is not publicly available, we explicitly display "Unable to verify" alongside source attribution and timestamps.',
  },
  {
    q: 'If a UPI ID or phone number shows "No Match", is it safe to pay?',
    a: 'Never assume an unflagged identifier is safe. Scammers create fresh handles daily. Always inspect the registered legal name inside your official UPI app before confirming, and remember you never enter a UPI PIN to receive money.',
  },
  {
    q: 'Will BEWARE AI ever ask for my OTP, UPI PIN, ATM PIN, or card CVV?',
    a: 'Never. Our Bank Account Checker blocks 4-digit and 6-digit PIN/OTP-like entries and hashes account digits using SHA-256 so private account numbers are never stored or exposed.',
  },
  {
    q: 'How does the Family Impersonation Shield stop AI voice-clone scams?',
    a: 'It provides tailored red-flag checklists for callers posing as parents, siblings, friends, relatives, college classmates, or bank staff, trusted callback protocols, an offline Family Passphrase tool, and live FamilyShield SOS coordination.',
  },
  {
    q: 'What should I do first if money has already been transferred?',
    a: 'Immediately call India’s National Cyber Crime Helpline 1930, contact your bank through its official app or card-back helpline to freeze debits, and submit your UTR details on https://cybercrime.gov.in/.',
  },
];

const FALLBACK_ALERTS = [
  {
    id: 'ALR-001',
    category: 'DIGITAL ARREST SCAMS',
    title: 'Fake CBI & TRAI video-call extortion',
    summary: 'Indian police never conduct arrests or verification deposits on Skype or WhatsApp video.',
    Icon: AlertOctagon,
  },
  {
    id: 'ALR-002',
    category: 'UPI & QR CODE SCAMS',
    title: 'Refund & buyer advance PIN traps',
    summary: 'Scanning a QR code or entering a UPI PIN always debits money—never credits refunds.',
    Icon: QrCode,
  },
  {
    id: 'ALR-003',
    category: 'AI VOICE CLONING',
    title: 'Cloned emergency calls from "family"',
    summary: 'Hang up on unfamiliar numbers and verify via your saved phone contact and offline passphrase.',
    Icon: AudioWaveform,
  },
  {
    id: 'ALR-004',
    category: 'FAKE CUSTOMER SUPPORT',
    title: 'Remote-access support number traps',
    summary: 'Dial helplines only from official banking apps; never install AnyDesk or TeamViewer.',
    Icon: Headphones,
  },
];

/* Crisp geometric cybersecurity editorial panels for Nio-style 0px-corner split blocks */
function EditorialPanel({ variant = 'upi', captionLeft, captionRight }) {
  return (
    <div className="relative flex min-h-[380px] w-full flex-col justify-between overflow-hidden bg-[#08111E] p-8 lg:min-h-[460px] lg:p-12">
      <div className="nio-grid-bg pointer-events-none absolute inset-0 opacity-70" />

      {/* Atmospheric Radial Accent */}
      <div
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full blur-3xl"
        style={{
          background:
            variant === 'emergency'
              ? 'radial-gradient(circle, rgba(255,77,79,0.28) 0%, rgba(8,17,30,0) 70%)'
              : 'radial-gradient(circle, rgba(46,123,255,0.28) 0%, rgba(8,17,30,0) 70%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-[#9DB0CE]">
        <span>BEWARE AI // TELEMETRY</span>
        <span className="font-mono-tech text-[#5496FF]">ENCRYPTED CHECK</span>
      </div>

      {/* Center Minimal Editorial Artifact */}
      <div className="relative z-10 my-8 flex flex-1 items-center justify-center">
        {variant === 'philosophy' && (
          <div className="w-full max-w-sm border border-white/15 bg-[#0F1D2E]/90 p-6">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#5496FF]">
              PRIVACY &amp; HONESTY PROTOCOL
            </p>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-[#9DB0CE]">PIN / OTP / CVV Input</span>
                <span className="font-mono-tech font-semibold text-[#FF7875]">BLOCKED</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-[#9DB0CE]">Bank Digits Storage</span>
                <span className="font-mono-tech font-semibold text-[#5496FF]">SHA-256 ONLY</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DB0CE]">Source Attribution</span>
                <span className="font-mono-tech font-semibold text-[#4ADE80]">ALWAYS SHOWN</span>
              </div>
            </div>
          </div>
        )}

        {variant === 'upi' && (
          <div className="w-full max-w-sm border border-white/15 bg-[#0F1D2E]/95 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono-tech text-[11px] text-[#5496FF]">VPA + IFSC ENGINE</span>
              <QrCode className="h-4 w-4 text-[#5496FF]" />
            </div>
            <p className="font-mono-tech mt-4 text-sm font-semibold text-white">
              sbi.kyc.refund@okaxis
            </p>
            <p className="mt-2 text-xs text-[#9DB0CE]">
              Sponsor Bank: <span className="text-white">Axis Bank (Google Pay)</span>
            </p>
            <p className="mt-1 text-xs text-[#FF9D66]">
              Pattern Flag: &quot;kyc&quot;, &quot;refund&quot; detected
            </p>
            <div className="mt-4 border-t border-white/10 pt-3 text-[11px] text-[#9DB0CE]">
              NPCI Private Holder Data: Protected • Timestamped
            </div>
          </div>
        )}

        {variant === 'family' && (
          <div className="w-full max-w-sm border border-white/15 bg-[#0F1D2E]/95 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono-tech text-[11px] text-[#5496FF]">IMPERSONATION SHIELD</span>
              <Users className="h-4 w-4 text-[#5496FF]" />
            </div>
            <p className="mt-4 text-sm font-medium text-white">
              Trusted Callback + Offline Passphrase
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
              {['Parents', 'Siblings', 'Friends', 'Classmates', 'Relatives', 'Bank Staff'].map((role) => (
                <div key={role} className="border border-white/10 bg-[#08111E] px-3 py-2 text-[#E6ECF8]">
                  {role}
                </div>
              ))}
            </div>
          </div>
        )}

        {variant === 'channels' && (
          <div className="w-full max-w-sm border border-white/15 bg-[#0F1D2E]/95 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono-tech text-[11px] text-[#5496FF]">MULTI-CHANNEL TRIAGE</span>
              <Link2 className="h-4 w-4 text-[#5496FF]" />
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="border border-white/10 bg-[#08111E] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#9DB0CE]">AI MESSAGE ESTIMATE</p>
                <p className="mt-1 font-medium text-white">Urgency &amp; phishing indicator check</p>
              </div>
              <div className="border border-white/10 bg-[#08111E] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#9DB0CE]">SAFE URL SANDBOX</p>
                <p className="mt-1 font-medium text-white">Inspects links without opening them</p>
              </div>
            </div>
          </div>
        )}

        {variant === 'trust' && (
          <div className="flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#2E7BFF]/40 bg-[#0F1D2E]">
              <Lock className="h-9 w-9 text-[#5496FF]" />
            </div>
            <p className="font-display mt-6 text-2xl italic text-white">
              &ldquo;Never fabricate safety.&rdquo;
            </p>
            <p className="mt-2 max-w-xs text-xs text-[#9DB0CE]">
              Every check separates verified branch/format evidence from unconfirmed user reports.
            </p>
          </div>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-[#E6ECF8]/75">
        <span>{captionLeft}</span>
        {captionRight && <span>{captionRight}</span>}
      </div>
    </div>
  );
}

export default function BewareAiHome({
  isAiActive,
  onOpenTool,
  onOpenPanicMode,
  onReplayTour,
}) {
  const [alerts, setAlerts] = useState(FALLBACK_ALERTS);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        }
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('[data-reveal-section]').forEach((el) => observer.observe(el));

    fetch('/api/admin?action=public-feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.alerts) && data.alerts.length > 0) {
          setAlerts(
            data.alerts.slice(0, 4).map((a, idx) => ({
              id: a.id,
              category: String(a.category || 'SCAM ADVISORY').toUpperCase(),
              title: a.title,
              summary: a.summary,
              Icon: FALLBACK_ALERTS[idx % FALLBACK_ALERTS.length].Icon,
            }))
          );
        }
      })
      .catch(() => {});

    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO SECTION — Nio Asymmetric Dark Navy Canvas + Giant Faint Watermark + Pill CTAs + 3 Feature Cards */}
      <section className="nio-grid-bg relative flex min-h-[94svh] w-full flex-col justify-between overflow-hidden bg-[#0F1D2E] px-5 pt-28 pb-8 sm:px-8 lg:px-12">
        {/* Atmospheric Right Glow + Subtle Giant Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 -right-20 h-[520px] w-[520px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(46,123,255,0.28) 0%, rgba(15,29,46,0) 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-12 hidden select-none text-right lg:block"
        >
          <p className="font-display text-[170px] leading-none font-semibold tracking-tight text-white/[0.035]">
            BEWARE
          </p>
          <p className="font-mono-tech text-xs tracking-[0.45em] text-[#5496FF]/20 uppercase">
            L&apos;INTELLIGENCE NUMÉRIQUE • INDIA
          </p>
        </div>

        <div />

        <div className="relative z-10 mx-auto w-full max-w-[1400px] py-8">
          {/* Bordered Dark-Glass Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#08111E]/70 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#9DB0CE]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isAiActive ? 'bg-[#22C55E]' : 'bg-[#FF7A2F]'
              }`}
            />
            <span>STOP. CHECK. STAY SAFE. • YOUR AI SAFETY COMPANION</span>
          </div>

          {/* Mixed-Type Editorial H1 (Manrope light + Cormorant Garamond italic) */}
          <h1 className="mt-7 max-w-4xl font-editorial text-4xl leading-[1.08] font-light tracking-tight text-white sm:text-6xl lg:text-[72px]">
            Think Before You Trust.
            <br />
            <span className="font-display font-normal italic text-[#5496FF]">
              Verify Before You Pay.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-relaxed font-light text-[#9DB0CE] sm:text-base">
            Calm, transparent digital fraud verification built for India. Inspect UPI IDs, bank IFSC branches, phone numbers, phishing links, panic messages, and family impersonation attempts before sending a rupee.
          </p>

          {/* Dual Pill CTAs */}
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenTool('upi-bank')}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#2E7BFF] px-7 py-3.5 text-xs font-semibold tracking-wide text-white shadow-xl shadow-[#2E7BFF]/30 transition hover:bg-[#5496FF]"
            >
              <span>Check Now</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenPanicMode}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-xs font-medium tracking-wide text-white transition hover:border-[#FF4D4F] hover:bg-[#FF4D4F]/15 hover:text-[#FF7875]"
            >
              <span>Emergency 1930</span>
            </button>
          </div>

          {/* 3 Rounded Dark-Glass Horizontal Feature Pills (matching Nio Hero bottom-left row) */}
          <div className="mt-12 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                id: 'upi-bank',
                title: 'UPI & Bank Check',
                sub: 'VPA handle & IFSC lookup',
                Icon: QrCode,
              },
              {
                id: 'family',
                title: 'Family Shield',
                sub: 'Impersonation & voice defense',
                Icon: Users,
              },
              {
                id: 'shield',
                title: 'Message & URL AI',
                sub: 'SMS, phone & phishing check',
                Icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenTool(item.id)}
                  className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#08111E]/75 px-4 py-3.5 text-left transition hover:border-[#2E7BFF]/60 hover:bg-[#13243A]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#5496FF]" />
                  <div>
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <p className="text-[11px] text-[#9DB0CE]">{item.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Utility Strip */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#9DB0CE]">
          <span>ROOTED IN TRUST</span>
          <button
            type="button"
            onClick={() =>
              document.getElementById('philosophy')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex items-center gap-1.5 text-white/80 transition hover:text-[#5496FF]"
          >
            <span>SCROLL TO DISCOVER</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#5496FF]" />
          </button>
          <span>INDIA HELPLINE 1930</span>
        </div>
      </section>

      {/* 2. OUR PHILOSOPHY — Edge-to-Edge 50/50 Dark Split with Vertical Left Accent Rule */}
      <section
        id="philosophy"
        data-reveal-section
        className="reveal-section grid w-full grid-cols-1 border-t border-white/10 bg-[#0B1626] lg:grid-cols-2"
      >
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16 lg:py-24">
          <div className="max-w-lg border-l border-[#2E7BFF]/75 pl-6">
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5496FF]">
              OUR PHILOSOPHY
            </p>
            <h2 className="mt-3 font-editorial text-3xl leading-[1.15] font-light text-white sm:text-4xl lg:text-5xl">
              We&apos;re changing the way India{' '}
              <span className="font-display font-normal italic text-[#5496FF]">
                verifies before trusting.
              </span>
            </h2>
            <p className="mt-6 text-sm leading-relaxed font-light text-[#9DB0CE]">
              Digital fraud rarely succeeds through technical hacking—it works by manufacturing panic. Scammers impersonate parents, classmates, CBI officers, and bank support desks so victims transfer money in seconds.
            </p>
            <p className="mt-4 text-sm leading-relaxed font-light text-[#9DB0CE]">
              BEWARE AI interrupts urgency with calm verification tools, honest source attribution, and zero collection of your PINs, OTPs, or banking passwords.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenTool('about')}
                className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-white transition hover:border-[#2E7BFF]"
              >
                About BEWARE AI
              </button>
              <button
                type="button"
                onClick={onReplayTour}
                className="rounded-full border border-white/10 px-5 py-2.5 text-xs font-medium text-[#9DB0CE] transition hover:text-white"
              >
                Interactive Walkthrough
              </button>
            </div>
          </div>
        </div>

        <EditorialPanel
          variant="philosophy"
          captionLeft="STOP. CHECK. STAY SAFE."
          captionRight="BUILT FOR INDIA"
        />
      </section>

      {/* 3. HOW IT WORKS + CORE SECURITY SUITE — Nio Warm Ivory (#F5F2EC) Surface + 3 Zig-Zag Splits */}
      <section
        id="experience"
        data-reveal-section
        className="reveal-section w-full bg-[#F5F2EC] text-[#0F1D2E]"
      >
        {/* Asymmetric Two-Column Intro */}
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-end gap-8 px-5 pt-20 pb-14 sm:px-8 lg:grid-cols-12 lg:px-12 lg:pt-24">
          <div className="border-l border-[#2E7BFF] pl-6 lg:col-span-6">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.24em] text-[#2E7BFF]">
              CORE SECURITY TOOLS
            </p>
            <h2 className="mt-2 font-editorial text-3xl leading-[1.12] font-light text-[#0F1D2E] sm:text-5xl">
              How it works.
              <br />
              <span className="font-display font-normal italic text-[#2E7BFF]">
                Six layers of verification.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-6 lg:pl-12">
            <p className="text-sm leading-relaxed text-[#46566E]">
              Every check runs in three calm steps: submit an identifier safely, review format &amp; authorized intelligence sources with exact timestamps, and confirm via trusted channels before paying.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { id: 'upi-bank', label: 'UPI Checker' },
                { id: 'bank-checker', label: 'Bank & IFSC' },
                { id: 'family', label: 'Family Shield' },
                { id: 'shield', label: 'Message AI' },
                { id: 'phone', label: 'Phone Checker' },
                { id: 'links', label: 'URL Checker' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onOpenTool(chip.id)}
                  className="rounded-full border border-[#0F1D2E]/20 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Zig-Zag Split 01: Signature UPI & Bank Checker */}
        <div className="grid w-full grid-cols-1 border-t border-[#0F1D2E]/10 lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
            <div className="max-w-lg">
              <div className="flex items-center gap-3">
                <span className="font-mono-tech text-xs font-bold text-[#2E7BFF]">01</span>
                <span className="h-px w-10 bg-[#0F1D2E]/25" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#46566E]">
                  SIGNATURE FEATURE
                </span>
              </div>
              <h3 className="mt-4 font-editorial text-2xl font-light text-[#0F1D2E] sm:text-4xl">
                UPI ID &amp; Bank Account Verification
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#46566E]">
                Validate UPI VPA syntax, identify the Sponsor PSP Bank &amp; App, flag suspicious &ldquo;kyc&rdquo; and &ldquo;refund&rdquo; terms, validate 11-character RBI IFSC codes via authorized branch directories, and mask sensitive account numbers with SHA-256 hashing.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenTool('upi-bank')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#0F1D2E]/25 px-5 py-2.5 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Check UPI ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTool('bank-checker')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#0F1D2E]/25 px-5 py-2.5 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Check Bank &amp; IFSC</span>
                </button>
              </div>
            </div>
          </div>

          <EditorialPanel
            variant="upi"
            captionLeft="BEWARE AI / PAYMENT VERIFICATION"
            captionRight="01 — 03"
          />
        </div>

        {/* Zig-Zag Split 02: Signature Family Impersonation Shield (Visual Left / Text Right) */}
        <div className="grid w-full grid-cols-1 border-t border-[#0F1D2E]/10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <EditorialPanel
              variant="family"
              captionLeft="BEWARE AI / FAMILY IMPERSONATION SHIELD"
              captionRight="02 — 03"
            />
          </div>

          <div className="order-1 flex flex-col justify-center px-6 py-14 sm:px-12 lg:order-2 lg:px-16 lg:py-20">
            <div className="max-w-lg">
              <div className="flex items-center gap-3">
                <span className="font-mono-tech text-xs font-bold text-[#2E7BFF]">02</span>
                <span className="h-px w-10 bg-[#0F1D2E]/25" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#46566E]">
                  SIGNATURE FEATURE
                </span>
              </div>
              <h3 className="mt-4 font-editorial text-2xl font-light text-[#0F1D2E] sm:text-4xl">
                Family Impersonation &amp; Voice-Clone Shield
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#46566E]">
                Dedicated playbooks for scammers pretending to be parents, siblings, friends, relatives, college classmates, or bank staff—combining trusted callback rules, interactive checklists, offline passphrases, and live FamilyShield SOS sync.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenTool('family')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#0F1D2E]/25 px-5 py-2.5 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Open Family Shield</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Zig-Zag Split 03: AI Message Detector, Phone Checker & Safe URL Inspector */}
        <div className="grid w-full grid-cols-1 border-t border-[#0F1D2E]/10 lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
            <div className="max-w-lg">
              <div className="flex items-center gap-3">
                <span className="font-mono-tech text-xs font-bold text-[#2E7BFF]">03</span>
                <span className="h-px w-10 bg-[#0F1D2E]/25" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#46566E]">
                  MESSAGES, CALLS &amp; LINKS
                </span>
              </div>
              <h3 className="mt-4 font-editorial text-2xl font-light text-[#0F1D2E] sm:text-4xl">
                AI Message, Phone &amp; URL Inspection
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#46566E]">
                Paste SMS, WhatsApp messages, or screenshots for clearly labeled AI risk estimates, validate international phone numbers without unsupported accusations, and check phishing links without ever opening them.
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenTool('shield')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F1D2E]/25 px-4 py-2 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Message AI</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTool('phone')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F1D2E]/25 px-4 py-2 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Phone Checker</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTool('links')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F1D2E]/25 px-4 py-2 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>URL Checker</span>
                </button>
              </div>
            </div>
          </div>

          <EditorialPanel
            variant="channels"
            captionLeft="BEWARE AI / MULTI-CHANNEL INSPECTION"
            captionRight="03 — 03"
          />
        </div>
      </section>

      {/* 4. IMMERSIVE EMERGENCY SECTION — Nio Floating Sharp-Edged Warm Ivory Card over Full-Bleed Atmospheric Backdrop */}
      <section
        data-reveal-section
        className="reveal-section nio-grid-bg relative flex min-h-[600px] w-full items-center bg-[#08111E] px-5 py-20 sm:px-8 lg:px-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 78% 45%, rgba(255, 77, 79, 0.22) 0%, rgba(8, 17, 30, 0.92) 62%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-8 hidden select-none font-display text-[190px] leading-none font-semibold text-white/[0.04] lg:block"
        >
          1930
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1400px]">
          <div className="max-w-xl bg-[#F5F2EC] p-8 text-[#0F1D2E] shadow-2xl sm:p-12">
            <div className="border-l-2 border-[#FF4D4F] pl-5">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF4D4F]">
                EMERGENCY RESPONSE // GOLDEN HOUR
              </p>
              <h2 className="mt-2 font-editorial text-3xl leading-tight font-light text-[#0F1D2E] sm:text-4xl">
                Money already sent?{' '}
                <span className="font-display font-normal italic text-[#FF4D4F]">
                  Act within minutes.
                </span>
              </h2>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#46566E]">
              Immediately contact your bank through its official app or card-back helpline to request a debit freeze, call India&apos;s National Cyber Crime Helpline <strong>1930</strong>, and report your UTR at <strong>https://cybercrime.gov.in/</strong>.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#46566E]">
              Dedicated step-by-step protocols available for UPI fraud, shared OTPs, fake bank calls, family impersonation, and remote-access requests.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenTool('emergency')}
                className="inline-flex items-center gap-2 rounded-full border border-[#0F1D2E] px-6 py-3 text-xs font-semibold text-[#0F1D2E] transition hover:bg-[#0F1D2E] hover:text-white"
              >
                <span>Open Emergency Guide</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href="tel:1930"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF4D4F] px-6 py-3 text-xs font-semibold text-white transition hover:bg-red-600"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Call 1930</span>
              </a>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2 py-3 text-xs font-semibold text-[#2E7BFF] hover:underline"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AT A GLANCE — Nio 50/50 Split: Deep Visual Left + Warm Ivory 2x2 Hairline Metrics Right */}
      <section
        data-reveal-section
        className="reveal-section grid w-full grid-cols-1 bg-[#F5F2EC] text-[#0F1D2E] lg:grid-cols-2"
      >
        <EditorialPanel
          variant="trust"
          captionLeft="TRANSPARENCY IS WHERE OUR TRUST BEGINS."
          captionRight=""
        />

        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16 lg:py-20">
          <div className="max-w-lg">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.24em] text-[#2E7BFF]">
              WHY CHOOSE BEWARE AI
            </p>
            <h2 className="mt-2 font-editorial text-3xl leading-[1.12] font-light text-[#0F1D2E] sm:text-5xl">
              Built for clarity.{' '}
              <span className="font-display font-normal italic text-[#2E7BFF]">
                Honest by design.
              </span>
            </h2>

            {/* 2x2 Hairline Metrics Grid matching Nio #tasting */}
            <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8">
              {[
                { num: '6', label: 'CORE SECURITY TOOLS' },
                { num: '9', label: 'SCAM AWARENESS GUIDES' },
                { num: '0', label: 'PINS OR OTPS EVER ASKED' },
                { num: '1930', label: 'INDIA CYBER HELPLINE' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-editorial text-4xl font-light text-[#2E7BFF] sm:text-5xl">
                    {stat.num}
                  </p>
                  <div className="my-3 h-px w-full bg-[#0F1D2E]/15" />
                  <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#46566E]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-8 text-sm leading-relaxed text-[#46566E]">
              Every verification displays its exact source, last-updated timestamp, and privacy boundaries—distinctly separating reported identifiers from confirmed fraud without inventing customer testimonials.
            </p>

            <button
              type="button"
              onClick={() => onOpenTool('tools')}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#0F1D2E]/25 px-6 py-3 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
            >
              <span>Explore all security tools</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. LATEST SCAM AWARENESS & ALERTS — Nio .community Dark Navy Split + 2x2 Hairline Grid */}
      <section
        data-reveal-section
        className="reveal-section w-full bg-[#0F1D2E] px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="border-l border-[#2E7BFF]/75 pl-6 lg:col-span-5">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.24em] text-[#5496FF]">
              SCAM AWARENESS &amp; ALERTS
            </p>
            <h2 className="mt-3 font-editorial text-3xl leading-[1.15] font-light text-white sm:text-4xl lg:text-5xl">
              Digital safety begins with{' '}
              <span className="font-display font-normal italic text-[#5496FF]">
                knowing the trap.
              </span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed font-light text-[#9DB0CE]">
              Read concise Indian scam playbooks across UPI fraud, QR traps, fake customer support, Digital Arrest extortion, job deposits, investment groups, AI voice cloning, and phishing links.
            </p>
            <button
              type="button"
              onClick={() => onOpenTool('library')}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-medium text-white transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF]"
            >
              <span>Open Awareness Library</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
            {alerts.map((alert) => {
              const Icon = alert.Icon || ShieldCheck;
              return (
                <div key={alert.id} className="border-b border-white/12 pb-6">
                  <Icon className="h-4 w-4 text-[#5496FF]" />
                  <p className="font-mono-tech mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                    {alert.category}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#E6ECF8]">{alert.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#9DB0CE]">{alert.summary}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. CENTERED CONVERSION + 40/60 FAQ ACCORDION — Nio #visit Warm Ivory Section */}
      <section
        data-reveal-section
        className="reveal-section w-full bg-[#F5F2EC] px-5 py-20 text-[#0F1D2E] sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-[1400px]">
          {/* Centered Conversion Block */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.24em] text-[#2E7BFF]">
              STOP. CHECK. STAY SAFE.
            </p>
            <h2 className="mt-3 font-editorial text-4xl leading-[1.1] font-light text-[#0F1D2E] sm:text-5xl">
              One deliberate pause
              <br />
              <span className="font-display font-normal italic text-[#2E7BFF]">
                can protect everything.
              </span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#46566E]">
              Verify a UPI ID, check an IFSC branch, run an AI message estimate, or establish a Family Passphrase before taking financial action.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenTool('upi-bank')}
                className="inline-flex items-center gap-2 rounded-full bg-[#2E7BFF] px-7 py-3.5 text-xs font-semibold text-white shadow-lg shadow-[#2E7BFF]/25 transition hover:bg-[#5496FF]"
              >
                <span>Check Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenTool('contact')}
                className="rounded-full border border-[#0F1D2E]/25 px-7 py-3.5 text-xs font-semibold text-[#0F1D2E] transition hover:border-[#0F1D2E]"
              >
                Contact &amp; Feedback
              </button>
            </div>
          </div>

          {/* 40/60 FAQ Split */}
          <div className="mt-20 grid grid-cols-1 gap-10 border-t border-[#0F1D2E]/12 pt-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.24em] text-[#2E7BFF]">
                QUESTIONS
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-light text-[#0F1D2E] sm:text-3xl">
                Everything you need to know before checking.
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#46566E] sm:text-sm">
                Clear answers about our privacy-first checks, official NPCI/RBI boundaries, and India cyber fraud emergency procedures.
              </p>
            </div>

            <div className="divide-y divide-[#0F1D2E]/12 border-y border-[#0F1D2E]/12 lg:col-span-7">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium text-[#0F1D2E]"
                    >
                      <span>{item.q}</span>
                      {open ? (
                        <Minus className="h-4 w-4 shrink-0 text-[#2E7BFF]" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-[#2E7BFF]" />
                      )}
                    </button>
                    {open && (
                      <div className="pb-5 text-xs leading-relaxed text-[#46566E] sm:text-sm">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. EDITORIAL FOOTER — Warm Stone Surface matching Nio 3-column + hairline bottom bar */}
      <footer className="border-t border-[#0F1D2E]/10 bg-[#ECE8DF] px-5 py-16 text-[#0F1D2E] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo
                darkText
                subtitle
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              />
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#46566E]">
                Your AI-powered digital safety companion. Designed to stop panic-driven UPI, bank, and impersonation fraud across India.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.22em] text-[#46566E]">
                EXPLORE TOOLS
              </p>
              <ul className="mt-4 space-y-2.5 text-xs font-medium text-[#0F1D2E]">
                <li><button type="button" onClick={() => onOpenTool('upi-bank')} className="hover:text-[#2E7BFF]">UPI ID Checker</button></li>
                <li><button type="button" onClick={() => onOpenTool('bank-checker')} className="hover:text-[#2E7BFF]">Bank Account &amp; IFSC</button></li>
                <li><button type="button" onClick={() => onOpenTool('family')} className="hover:text-[#2E7BFF]">Family Impersonation Shield</button></li>
                <li><button type="button" onClick={() => onOpenTool('shield')} className="hover:text-[#2E7BFF]">AI Scam Message Detector</button></li>
                <li><button type="button" onClick={() => onOpenTool('phone')} className="hover:text-[#2E7BFF]">Phone Number Checker</button></li>
                <li><button type="button" onClick={() => onOpenTool('links')} className="hover:text-[#2E7BFF]">Website &amp; URL Checker</button></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.22em] text-[#46566E]">
                TRUST &amp; LEGAL
              </p>
              <ul className="mt-4 space-y-2.5 text-xs font-medium text-[#0F1D2E]">
                <li><button type="button" onClick={() => onOpenTool('library')} className="hover:text-[#2E7BFF]">Scam Awareness Library</button></li>
                <li><button type="button" onClick={() => onOpenTool('emergency')} className="text-[#D9363E] hover:underline">Emergency Assistance (1930)</button></li>
                <li><button type="button" onClick={() => onOpenTool('about')} className="hover:text-[#2E7BFF]">About BEWARE AI</button></li>
                <li><button type="button" onClick={() => onOpenTool('contact')} className="hover:text-[#2E7BFF]">Contact &amp; Feedback</button></li>
                <li><button type="button" onClick={() => onOpenTool('privacy')} className="hover:text-[#2E7BFF]">Privacy Policy</button></li>
                <li><button type="button" onClick={() => onOpenTool('terms')} className="hover:text-[#2E7BFF]">Terms &amp; Conditions</button></li>
                <li><button type="button" onClick={() => onOpenTool('disclaimer')} className="hover:text-[#2E7BFF]">Disclaimer</button></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#0F1D2E]/12 pt-6 text-[11px] text-[#46566E]">
            <p>© {new Date().getFullYear()} BEWARE AI. Not affiliated with NPCI, RBI, or Indian Police.</p>
            <p className="font-mono-tech tracking-wider text-[#0F1D2E]">STOP. CHECK. STAY SAFE.</p>
            <div className="flex items-center gap-4">
              <span>1930 • cybercrime.gov.in</span>
              <button
                type="button"
                onClick={() => onOpenTool('admin')}
                className="text-[#46566E]/70 hover:text-[#2E7BFF]"
              >
                Operations Console
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
