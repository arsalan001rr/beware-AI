import { useState } from 'react';
import {
  ShieldCheck,
  SearchCheck,
  UserCheck,
  Users,
  Mic,
  MapPin,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react';
import { BrandLogo, PrimaryButton, SecondaryButton, RiskBadge } from './ui/AxonPrimitives.jsx';

const TOUR_STEPS = [
  {
    code: '01 / 04',
    eyebrow: 'STEP 01 — SCAM PROTECTION',
    heading: 'STOP. THINK. VERIFY.',
    description:
      'Check suspicious messages, calls, screenshots and links using AI-powered scam analysis.',
    previewTitle: 'SCAM CHECKER PREVIEW',
    previewContent: (
      <div className="space-y-3 rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] p-4">
        <div className="flex items-center justify-between">
          <RiskBadge level="HIGH" label="HIGH RISK • 93/100" />
          <span className="text-[10px] text-[#8A8A8A]">GEMINI AI</span>
        </div>
        <p className="text-xs text-[#DDDDDD]">
          &ldquo;TRAI &amp; CBI Digital Verification: transfer Rs. 45,000 security deposit...&rdquo;
        </p>
        <div className="border-t border-[#2A2A2A] pt-2 text-[11px] text-[#35D39A]">
          3-SECOND VERDICT: Fake authority threat. Hang up immediately.
        </div>
      </div>
    ),
    icon: SearchCheck,
  },
  {
    code: '02 / 04',
    eyebrow: 'STEP 02 — TRUSTCHECK AI',
    heading: 'KNOW WHO YOU ARE DEALING WITH.',
    description:
      'Assess suspicious callers and organisations using independent verification evidence.',
    previewTitle: 'TRUSTCHECK AI PREVIEW',
    previewContent: (
      <div className="space-y-3 rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] p-4">
        <div className="flex items-center justify-between">
          <RiskBadge level="AMBER" label="AMBER — NOT FULLY VERIFIED" />
          <span className="text-[10px] text-[#8A8A8A]">INDEPENDENT CHECK</span>
        </div>
        <p className="text-xs text-[#DDDDDD]">
          Claimed: HDFC Bank • +91-9876543210
        </p>
        <div className="border-t border-[#2A2A2A] pt-2 text-[11px] text-[#F5B942]">
          Caller ID is never proof. Call official helpline on card back.
        </div>
      </div>
    ),
    icon: UserCheck,
  },
  {
    code: '03 / 04',
    eyebrow: 'STEP 03 — FAMILYSHIELD',
    heading: 'PROTECT YOUR FAMILY TOGETHER.',
    description:
      'Connect trusted family members, receive safety alerts and help each other during emergencies.',
    previewTitle: 'FAMILYSHIELD PREVIEW',
    previewContent: (
      <div className="space-y-3 rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] p-4">
        <div className="flex items-center justify-between">
          <RiskBadge level="GREEN" label="PRIVATE GROUP SYNC" />
          <span className="text-[10px] text-[#AA88FF]">SOS + CHECK-IN</span>
        </div>
        <div className="space-y-1.5 text-[11px] text-[#DDDDDD]">
          <p>10:30 AM — Father shared suspicious bank call alert</p>
          <p className="text-[#35D39A]">10:32 AM — Son acknowledged &amp; called</p>
        </div>
      </div>
    ),
    icon: Users,
  },
  {
    code: '04 / 04',
    eyebrow: 'STEP 04 — AI SECURITY ASSISTANT',
    heading: 'YOUR AI SAFETY COMPANION.',
    description:
      'Ask questions about suspicious calls, online fraud, digital arrest threats and cyber safety.',
    previewTitle: 'BEWARE AI VOICE & CYBERTRACE PREVIEW',
    previewContent: (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#5496FF]">
            <Mic className="h-3.5 w-3.5" />
            <span>BEWARE AI VOICE</span>
          </div>
          <p className="text-[11px] text-[#8A8A8A]">
            Real-time Gemini Live voice guidance &amp; calm text fallback.
          </p>
        </div>
        <div className="rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#35D39A]">
            <MapPin className="h-3.5 w-3.5" />
            <span>CYBERTRACE AI</span>
          </div>
          <p className="text-[11px] text-[#8A8A8A]">
            Lawful evidence hashing, EXIF &amp; approximate IP analysis.
          </p>
        </div>
      </div>
    ),
    icon: Mic,
  },
];

export default function OnboardingWalkthrough({ onComplete }) {
  const [phase, setPhase] = useState('welcome'); // 'welcome' | 'tour'
  const [stepIndex, setStepIndex] = useState(0);

  if (phase === 'welcome') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="axon-welcome-heading"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="cyber-surface onboarding-enter w-full max-w-2xl rounded-2xl p-7 sm:p-10">
          <div className="mb-8 flex items-center justify-between">
            <BrandLogo />
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-[#8A8A8A] transition hover:text-[#DDDDDD]"
            >
              <span>Skip Tour</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-4 inline-flex items-center gap-2 rounded border border-[#2E7BFF]/40 bg-[#2E7BFF]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>BEWARE AI</span>
          </div>

          <h1
            id="axon-welcome-heading"
            className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            WELCOME TO BEWARE AI
          </h1>

          <p className="mt-3 text-base font-semibold text-[#5496FF] sm:text-lg">
            Stop. Check. Stay Safe. — Your AI-powered digital safety companion.
          </p>

          <p className="mt-3 text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
            Verify UPI IDs, bank IFSC branches, family impersonation threats, suspicious messages, caller numbers, and phishing links before you trust or pay.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <PrimaryButton onClick={() => setPhase('tour')} className="sm:flex-1">
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
            <SecondaryButton onClick={onComplete}>
              <span>Skip Tour</span>
            </SecondaryButton>
          </div>
        </div>
      </div>
    );
  }

  const step = TOUR_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const StepIcon = step.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="axon-tour-heading"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
    >
      <div className="cyber-surface onboarding-enter w-full max-w-3xl overflow-hidden rounded-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#2A2A2A] bg-[#0A0A0A] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded border border-[#AA88FF]/40 bg-[#AA88FF]/10 px-2 py-0.5 text-[11px] font-bold text-[#AA88FF]">
              {step.code}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A8A8A]">
              {step.eyebrow}
            </span>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-[#8A8A8A] transition hover:text-white"
          >
            <span>Skip Tour</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Step Body */}
        <div key={step.code} className="onboarding-step-fade p-6 sm:p-8">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#AA88FF]/40 bg-[#171717] text-[#AA88FF]">
            <StepIcon className="h-5 w-5" />
          </div>

          <h2
            id="axon-tour-heading"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            {step.heading}
          </h2>

          <p className="mt-2.5 text-xs leading-relaxed text-[#8A8A8A] sm:text-sm">
            {step.description}
          </p>

          <div className="mt-6">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A8A8A]">
              {step.previewTitle}
            </p>
            {step.previewContent}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-[#2A2A2A] bg-[#0A0A0A] px-6 py-4 sm:flex-row">
          {/* 4-Step Progress Indicator */}
          <div className="flex items-center gap-2">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.code}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Go to step ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stepIndex
                    ? 'w-8 bg-[#AA88FF]'
                    : 'w-3 bg-[#2A2A2A] hover:bg-[#8A8A8A]'
                }`}
              />
            ))}
          </div>

          <div className="flex w-full items-center justify-end gap-2.5 sm:w-auto">
            <SecondaryButton
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              disabled={isFirst}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </SecondaryButton>

            <PrimaryButton
              onClick={() => {
                if (isLast) {
                  onComplete();
                } else {
                  setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
                }
              }}
              className="flex-1 sm:flex-initial"
            >
              <span>{isLast ? 'Get Started' : 'Next'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}
