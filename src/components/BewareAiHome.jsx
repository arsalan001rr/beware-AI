import { useEffect, useState } from 'react';
import {
  QrCode,
  Landmark,
  Users,
  MessageSquareWarning,
  Phone,
  Link2,
  ShieldCheck,
  ArrowRight,
  PhoneCall,
  ExternalLink,
  AlertOctagon,
  ChevronDown,
  Lock,
  EyeOff,
  CheckCircle2,
  Bell,
} from 'lucide-react';
import { BrandLogo } from './ui/AxonPrimitives.jsx';

const QUICK_TOOLS = [
  { id: 'upi-bank', label: 'UPI ID Checker', Icon: QrCode },
  { id: 'bank-checker', label: 'Bank & IFSC', Icon: Landmark },
  { id: 'family', label: 'Family Shield', Icon: Users },
  { id: 'shield', label: 'Message AI', Icon: MessageSquareWarning },
  { id: 'phone', label: 'Phone Checker', Icon: Phone },
  { id: 'links', label: 'URL Checker', Icon: Link2 },
];

const FAQ_ITEMS = [
  {
    q: 'Does BEWARE AI have direct access to NPCI, RBI, or my bank database?',
    a: 'No. BEWARE AI is an independent cybersecurity platform and never pretends to access private NPCI, RBI, I4C, or bank systems. When an external registry is not publicly available, we explicitly display "Unable to verify" alongside source attribution and timestamps.',
  },
  {
    q: 'If a UPI ID or phone number shows "No Match", is it guaranteed safe?',
    a: 'Never. New scammer accounts appear daily. Always confirm the legal payee name shown inside your official UPI app before authorizing a payment, and remember that you never enter a UPI PIN to receive money.',
  },
  {
    q: 'Will BEWARE AI ever ask for my OTP, UPI PIN, ATM PIN, or CVV?',
    a: 'Never. In fact, our Bank Account Checker explicitly blocks 4-digit and 6-digit PIN/OTP-like inputs and masks account digits with SHA-256 hashing so private banking numbers are never stored in plaintext.',
  },
  {
    q: 'How does the Family Impersonation Shield stop AI voice-cloning scams?',
    a: 'It equips households with persona-specific red-flag checklists (Parents, Siblings, Friends, Relatives, Classmates, Bank Staff), trusted callback protocols, an offline Family Passphrase generator, and a private FamilyShield SOS circle.',
  },
  {
    q: 'What should I do first if I already transferred money to a scammer?',
    a: 'Immediately call India’s National Cyber Crime Helpline 1930, contact your bank through its official helpline or app to freeze transactions, and submit a report with your UTR number at https://cybercrime.gov.in/.',
  },
];

const FALLBACK_ALERTS = [
  {
    id: 'ALR-001',
    title: 'Fake "Digital Arrest" Video Calls Impersonating CBI / TRAI',
    severity: 'HIGH',
    category: 'Digital Arrest Scams',
    summary:
      'Fraudsters spoof official badges on WhatsApp/Skype video calls and demand security deposits. Police never arrest citizens via video call.',
  },
  {
    id: 'ALR-002',
    title: 'UPI Collect & QR Code Traps on Marketplace Refunds',
    severity: 'HIGH',
    category: 'UPI & QR Scams',
    summary:
      'Scanning a QR code or entering your UPI PIN always debits money—it can never credit a refund into your account.',
  },
  {
    id: 'ALR-003',
    title: 'AI Voice-Cloned Emergency Calls From "Relatives" or "Classmates"',
    severity: 'MEDIUM',
    category: 'AI Voice Cloning',
    summary:
      'Short social audio clips are cloned for fake emergency requests. Always hang up and call back on their original saved number.',
  },
];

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
      { threshold: 0.12 }
    );
    document.querySelectorAll('[data-reveal-section]').forEach((el) => observer.observe(el));

    fetch('/api/admin?action=public-feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.alerts) && data.alerts.length > 0) {
          setAlerts(data.alerts.slice(0, 3));
        }
      })
      .catch(() => {});

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative z-10 w-full">
      {/* 1. HERO SECTION (Spacious Nio-inspired editorial composition) */}
      <section className="mx-auto flex min-h-[92svh] w-full max-w-[1440px] flex-col justify-between px-4 pt-28 pb-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#2E7BFF]/40 bg-[#0B1325] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#5496FF]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>STOP. CHECK. STAY SAFE.</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B1325] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9DB0CE]">
                <span className={`h-1.5 w-1.5 rounded-full ${isAiActive ? 'bg-[#22C55E]' : 'bg-[#FF7A2F]'}`} />
                <span>{isAiActive ? 'Gemini AI + Offline Engines Online' : 'Offline Heuristic Engines Ready'}</span>
              </span>
            </div>

            <h1 className="font-display text-4xl leading-[1.06] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Think Before You Trust.{' '}
              <span className="text-[#5496FF]">Verify Before You Pay.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[#9DB0CE] sm:text-base">
              Your AI-powered digital safety companion for India. Instantly inspect suspicious UPI IDs, bank IFSC codes, phone numbers, phishing links, panic messages, and family impersonation attempts—with honest verification limits and zero hidden data retention.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenTool('upi-bank')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E7BFF] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-xl shadow-[#2E7BFF]/30 transition hover:bg-[#5496FF]"
              >
                <span>Check Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenTool('family')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1325] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:border-[#2E7BFF]"
              >
                <Users className="h-4 w-4 text-[#5496FF]" />
                <span>Family Shield</span>
              </button>

              <button
                type="button"
                onClick={onOpenPanicMode}
                className="inline-flex items-center gap-2 rounded-xl border border-[#FF4D4F]/50 bg-[#FF4D4F]/15 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#FF7875] transition hover:bg-[#FF4D4F] hover:text-white"
              >
                <AlertOctagon className="h-4 w-4" />
                <span>Emergency 1930</span>
              </button>
            </div>
          </div>

          {/* Editorial Signature Verification Console Preview Card */}
          <div className="cyber-surface rounded-3xl p-6 shadow-2xl shadow-black/50 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
                  SIGNATURE SUITE
                </p>
                <h2 className="mt-1 text-lg font-bold text-white">
                  Rapid Verification Deck
                </h2>
              </div>
              <Lock className="h-5 w-5 text-[#22C55E]" />
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#9DB0CE]">
              Select any security tool to launch an immediate check without creating an account or exposing PINs/OTPs:
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {QUICK_TOOLS.map((tool) => {
                const Icon = tool.Icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onOpenTool(tool.id)}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#060B18] px-3.5 py-3 text-left text-xs font-semibold text-white transition hover:border-[#2E7BFF] hover:bg-[#111C33]"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#5496FF]" />
                    <span className="truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-[#FF7A2F]/30 bg-[#FF7A2F]/10 px-4 py-3 text-[11px] text-[#F4F7FC]">
              <span>Never enter UPI PIN, OTP, or CVV</span>
              <button
                type="button"
                onClick={onReplayTour}
                className="font-bold text-[#FF9D66] underline underline-offset-2 hover:text-white"
              >
                Walkthrough
              </button>
            </div>
          </div>
        </div>

        {/* Quick Trust Strip */}
        <div className="mt-12 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-xs sm:grid-cols-4">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#5496FF]">01 // PAYMENT SAFETY</p>
            <p className="mt-1 font-semibold text-white">UPI VPA &amp; IFSC Validation</p>
          </div>
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#5496FF]">02 // FAMILY DEFENSE</p>
            <p className="mt-1 font-semibold text-white">Voice-Clone &amp; Callback Shield</p>
          </div>
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#5496FF]">03 // ZERO SECRETS</p>
            <p className="mt-1 font-semibold text-white">SHA-256 Masked Identifiers</p>
          </div>
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF7875]">04 // INDIA GOLDEN HOUR</p>
            <p className="mt-1 font-semibold text-white">1930 &amp; cybercrime.gov.in</p>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS (Nio-inspired clean white editorial contrast section) */}
      <section
        data-reveal-section
        className="reveal-section nio-light-section w-full border-y border-slate-200 px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-[#2E7BFF]">
              HOW BEWARE AI WORKS
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#060B18] sm:text-5xl">
              Three calm steps before you tap Pay.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Pause & Submit Safely',
                body: 'Paste a UPI ID, IFSC + bank digits, phone number, message, or link. BEWARE AI masks sensitive bank digits and blocks PIN/OTP inputs.',
              },
              {
                num: '02',
                title: 'Inspect Verified Signals',
                body: 'We cross-check format rules, public IFSC branch metadata, authorized threat feeds, and moderated suspect reports with exact timestamps.',
              },
              {
                num: '03',
                title: 'Confirm via Trusted Channels',
                body: 'Follow our trusted callback rules, Family Passphrase checks, or official 1930 / bank freeze pathways whenever fraud is suspected.',
              },
            ].map((step) => (
              <div key={step.num} className="border-t-2 border-[#060B18]/15 pt-6">
                <span className="font-mono-tech text-xs font-bold text-[#2E7BFF]">
                  STEP {step.num}
                </span>
                <h3 className="mt-3 text-xl font-bold text-[#060B18]">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED SCAM PREVENTION TOOLS (Signature Pair + Core 6) */}
      <section
        data-reveal-section
        className="reveal-section mx-auto w-full max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-[#5496FF]">
              FEATURED SECURITY MODULES
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-5xl">
              Built Around Real Indian Fraud Vectors
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenTool('tools')}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5496FF] hover:text-white"
          >
            <span>Explore All 9 Tools</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Two Signature Highlights */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="axon-card flex flex-col justify-between rounded-3xl border-[#2E7BFF]/35 p-7">
            <div>
              <span className="font-mono-tech rounded bg-[#2E7BFF]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5496FF]">
                SIGNATURE FEATURE 01 // PAYMENT SAFETY
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                UPI &amp; Bank Account Safety Checker
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9DB0CE]">
                Validate UPI VPA handles, detect impersonation words (`kyc`, `refund`, `verify`), resolve authorized RBI IFSC branch details, and inspect moderated reports with full source attribution—never exposing account-holder privacy.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenTool('upi-bank')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E7BFF] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5496FF]"
              >
                <span>Open UPI Checker</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenTool('bank-checker')}
                className="rounded-xl border border-white/15 bg-[#060B18] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:border-[#2E7BFF]"
              >
                Bank &amp; IFSC Check
              </button>
            </div>
          </div>

          <div className="axon-card flex flex-col justify-between rounded-3xl border-[#2E7BFF]/35 p-7">
            <div>
              <span className="font-mono-tech rounded bg-[#FF7A2F]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FF9D66]">
                SIGNATURE FEATURE 02 // FAMILY DEFENSE
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                Family Impersonation Shield
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9DB0CE]">
                Spot scammers posing as parents, siblings, friends, relatives, college classmates, or bank staff. Includes AI voice-clone alerts, trusted callback rules, an offline Family Passphrase tool, and live FamilyShield SOS circles.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenTool('family')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E7BFF] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#5496FF]"
              >
                <span>Open Family Shield</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Remaining Core Tools Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              id: 'shield',
              title: 'AI Scam Message Detector',
              desc: 'Analyze SMS, WhatsApp chats, emails, and screenshots with clear AI risk estimates.',
              Icon: MessageSquareWarning,
            },
            {
              id: 'phone',
              title: 'Phone Number Checker',
              desc: 'Country-code E.164 check, official 1930 recognition, and threat intelligence lookup.',
              Icon: Phone,
            },
            {
              id: 'links',
              title: 'Website & URL Checker',
              desc: 'Detect lookalike Indian banking URLs safely without ever visiting the destination.',
              Icon: Link2,
            },
            {
              id: 'trustcheck',
              title: 'TrustCheck Caller AI',
              desc: 'Evaluate claimed business or government callers against independent official sources.',
              Icon: ShieldCheck,
            },
          ].map((tool) => {
            const Icon = tool.Icon;
            return (
              <div key={tool.id} className="axon-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2E7BFF]/35 bg-[#060B18] text-[#5496FF]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h4 className="mt-4 text-sm font-bold text-white">{tool.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE]">{tool.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTool(tool.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5496FF] hover:text-white"
                >
                  <span>Launch Tool</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. LATEST SCAM AWARENESS & ALERTS */}
      <section
        data-reveal-section
        className="reveal-section w-full border-t border-white/10 bg-[#0B1325]/90 px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF9D66]">
                <Bell className="h-3.5 w-3.5" />
                <span>LATEST SCAM AWARENESS &amp; ALERTS</span>
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
                Active Threat Patterns Across India
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenTool('library')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#060B18] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:border-[#2E7BFF]"
            >
              <span>Open Full Library (9 Guides)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {alerts.map((alert) => (
              <article key={alert.id} className="rounded-2xl border border-white/10 bg-[#060B18] p-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      alert.severity === 'HIGH'
                        ? 'bg-[#FF4D4F]/15 text-[#FF7875]'
                        : 'bg-[#FF7A2F]/15 text-[#FF9D66]'
                    }`}
                  >
                    {alert.severity} ADVISORY
                  </span>
                  <span className="text-[11px] text-[#9DB0CE]">{alert.category}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{alert.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9DB0CE]">{alert.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE BEWARE AI + TRANSPARENCY COMMITMENTS (No Fake Testimonials) */}
      <section
        data-reveal-section
        className="reveal-section mx-auto w-full max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="max-w-2xl">
          <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-[#5496FF]">
            WHY CHOOSE BEWARE AI
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
            Honest Cybersecurity — Zero Exaggeration, Zero Secret Collection
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              title: 'Zero Pin / OTP / Password Collection',
              body: 'Our forms intentionally reject PIN-length entries and mask sensitive account numbers via SHA-256 hashing before checking.',
              Icon: Lock,
            },
            {
              title: 'Transparent Source Attribution',
              body: 'Every result lists its exact verification engine, timestamp, and limitations—explicitly noting when NPCI or bank databases cannot be queried.',
              Icon: EyeOff,
            },
            {
              title: 'Calm Guidance Under Pressure',
              body: 'Designed for parents, elders, students, and busy professionals to interrupt urgency and connect victims directly to 1930.',
              Icon: CheckCircle2,
            },
          ].map((pillar) => {
            const Icon = pillar.Icon;
            return (
              <div key={pillar.title} className="cyber-surface rounded-2xl p-6">
                <Icon className="h-5 w-5 text-[#5496FF]" />
                <h3 className="mt-4 text-base font-bold text-white">{pillar.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9DB0CE]">{pillar.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. EMERGENCY ASSISTANCE CALLOUT */}
      <section
        data-reveal-section
        className="reveal-section mx-auto w-full max-w-[1440px] px-4 pb-20 sm:px-6 lg:px-10"
      >
        <div className="rounded-3xl border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF7875]">
                ALREADY TRANSFERRED MONEY OR SHARED AN OTP?
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
                Emergency Assistance &amp; Official 1930 Response
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#F4F7FC] sm:text-sm">
                Immediately contact your bank through official channels (your banking app or card-back helpline), call India’s national cyber fraud helpline <strong>1930</strong>, and report at <strong>https://cybercrime.gov.in/</strong>.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="tel:1930"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF4D4F] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-500"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Call 1930</span>
              </a>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#060B18] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:border-[#2E7BFF]"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onOpenTool('emergency')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#0B1325] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:border-[#2E7BFF]"
              >
                <span>All 6 Emergency Steps</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section
        data-reveal-section
        className="reveal-section w-full border-t border-white/10 bg-[#0B1325]/60 px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-[#5496FF]">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
              Clarity, Privacy &amp; Honest Limits
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="rounded-2xl border border-white/10 bg-[#060B18]">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#5496FF] transition ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. PROFESSIONAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#040812] px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <BrandLogo subtitle onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
            <p className="mt-4 text-xs leading-relaxed text-[#9DB0CE]">
              Your AI-powered digital safety companion. Built to help Indian households verify payment details, calls, and links before acting.
            </p>
          </div>

          <div>
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Security Tools
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#9DB0CE]">
              <li><button type="button" onClick={() => onOpenTool('upi-bank')} className="hover:text-white">UPI ID Checker</button></li>
              <li><button type="button" onClick={() => onOpenTool('bank-checker')} className="hover:text-white">Bank &amp; IFSC Checker</button></li>
              <li><button type="button" onClick={() => onOpenTool('family')} className="hover:text-white">Family Impersonation Shield</button></li>
              <li><button type="button" onClick={() => onOpenTool('shield')} className="hover:text-white">AI Scam Message Detector</button></li>
              <li><button type="button" onClick={() => onOpenTool('phone')} className="hover:text-white">Phone Number Checker</button></li>
              <li><button type="button" onClick={() => onOpenTool('links')} className="hover:text-white">Website &amp; URL Checker</button></li>
            </ul>
          </div>

          <div>
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Guidance &amp; Help
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#9DB0CE]">
              <li><button type="button" onClick={() => onOpenTool('library')} className="hover:text-white">Scam Awareness Library</button></li>
              <li><button type="button" onClick={() => onOpenTool('emergency')} className="hover:text-[#FF7875]">Emergency Assistance (1930)</button></li>
              <li><button type="button" onClick={() => onOpenTool('digital-arrest')} className="hover:text-white">Digital Arrest Guide</button></li>
              <li><button type="button" onClick={() => onOpenTool('about')} className="hover:text-white">About BEWARE AI</button></li>
              <li><button type="button" onClick={() => onOpenTool('contact')} className="hover:text-white">Contact &amp; Feedback</button></li>
            </ul>
          </div>

          <div>
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Legal &amp; Trust
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#9DB0CE]">
              <li><button type="button" onClick={() => onOpenTool('privacy')} className="hover:text-white">Privacy Policy</button></li>
              <li><button type="button" onClick={() => onOpenTool('terms')} className="hover:text-white">Terms &amp; Conditions</button></li>
              <li><button type="button" onClick={() => onOpenTool('disclaimer')} className="hover:text-white">Disclaimer &amp; Limitations</button></li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenTool('admin')}
                  className="text-[11px] text-[#9DB0CE]/60 hover:text-[#5496FF]"
                >
                  Operations Console
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-[#9DB0CE]">
          <p>BEWARE AI — STOP. CHECK. STAY SAFE. Advisory platform; not affiliated with NPCI, RBI, or Indian Police.</p>
          <p>National Cyber Crime Helpline: 1930 • cybercrime.gov.in</p>
        </div>
      </footer>
    </div>
  );
}
