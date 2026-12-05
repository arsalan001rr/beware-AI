import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  SearchCheck,
  UserCheck,
  MapPin,
  Mic,
  Users,
  ChevronDown,
  AlertOctagon,
  Link2,
  VideoOff,
  BarChart3,
  Clock,
  Bell,
  ArrowRight,
} from 'lucide-react';
import {
  PrimaryButton,
  SecondaryButton,
  ToolCard,
  FamilyMemberCard,
  RiskBadge,
} from './ui/AxonPrimitives.jsx';
import SlideIndicator from './SlideIndicator.jsx';

export default function ThreeSlideHome({
  activeSlide,
  setActiveSlide,
  isAiActive,
  familySession,
  onOpenTool,
  onScrollToSlide,
  onOpenPanicMode,
  onReplayTour,
}) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? window.scrollY / maxScroll : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            const idx = Number(entry.target.getAttribute('data-slide-index'));
            if (!Number.isNaN(idx)) {
              setActiveSlide(idx);
            }
          }
        }
      },
      { threshold: 0.22 }
    );

    const sections = document.querySelectorAll('[data-reveal-section]');
    sections.forEach((el) => sectionObserver.observe(el));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      sectionObserver.disconnect();
    };
  }, [setActiveSlide]);

  const group = familySession?.group || null;

  return (
    <div className="relative z-10 w-full">
      <SlideIndicator
        activeSlide={activeSlide}
        scrollProgress={scrollProgress}
        onSelectSlide={onScrollToSlide}
      />

      {/* SECTION 1: FULL-SCREEN HERO (90-100vh, full viewport width) */}
      <section
        data-slide-index={0}
        className="relative flex min-h-[94svh] w-full flex-col justify-between px-4 pt-24 pb-10 sm:px-6 lg:px-10"
      >
        <div />

        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded border border-[#2A2A2A] bg-[#111111] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#DDDDDD]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#AA88FF]" />
                <span>PAUSE &amp; CHECK</span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded border border-[#2A2A2A] bg-[#111111] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isAiActive ? 'bg-[#35D39A]' : 'bg-[#F5B942]'
                  }`}
                />
                <span className={isAiActive ? 'text-[#35D39A]' : 'text-[#F5B942]'}>
                  {isAiActive ? 'AI-READY (GEMINI)' : 'RULE-BASED SHIELD READY'}
                </span>
              </div>
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#AA88FF] sm:text-sm">
              STOP. THINK. VERIFY.
            </p>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your digital safety starts with one pause.
            </h1>

            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#8A8A8A] sm:text-base">
              AI-powered protection against scams, suspicious calls, fake identities and digital threats. Keep yourself and your family protected.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <PrimaryButton onClick={() => onOpenTool('shield')}>
                <SearchCheck className="h-4 w-4" />
                <span>CHECK FOR A SCAM</span>
              </PrimaryButton>

              <button
                type="button"
                onClick={onOpenPanicMode}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#FF5252]/50 bg-[#FF5252]/15 px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#FF5252] transition hover:bg-[#FF5252] hover:text-black"
              >
                <AlertOctagon className="h-4 w-4" />
                <span>I&apos;VE BEEN SCAMMED</span>
              </button>

              <SecondaryButton onClick={() => onScrollToSlide(1)}>
                <span>EXPLORE AI PROTECTION</span>
              </SecondaryButton>
            </div>
          </div>

          {/* Right Hero Summary Panel */}
          <div className="cyber-surface rounded-2xl p-6 lg:col-span-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA88FF]">
              LIVE PROTECTION SUITE
            </p>
            <h2 className="mt-2 text-lg font-bold text-white">
              One-stop AI shield for India
            </h2>
            <ul className="mt-4 space-y-3 text-xs text-[#DDDDDD]">
              <li className="flex items-center justify-between border-b border-[#2A2A2A] pb-2">
                <span>Scam Message &amp; Screenshot Scan</span>
                <span className="text-[#35D39A]">ACTIVE</span>
              </li>
              <li className="flex items-center justify-between border-b border-[#2A2A2A] pb-2">
                <span>TrustCheck Contact Verification</span>
                <span className="text-[#35D39A]">ACTIVE</span>
              </li>
              <li className="flex items-center justify-between border-b border-[#2A2A2A] pb-2">
                <span>Pause AI Real-Time Voice</span>
                <span className="text-[#AA88FF]">READY</span>
              </li>
              <li className="flex items-center justify-between">
                <span>India Cyber Crime Helpline</span>
                <a href="tel:1930" className="font-bold text-[#AA88FF] hover:underline">
                  1930
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A]">
          <button
            type="button"
            onClick={() => onScrollToSlide(1)}
            className="inline-flex items-center gap-2 transition hover:text-[#AA88FF]"
          >
            <ChevronDown className="h-4 w-4 animate-bounce text-[#AA88FF]" />
            <span>SCROLL TO EXPLORE</span>
          </button>
          <span>01 / 03</span>
        </div>
      </section>

      {/* SECTION 2: SCAMSHIELD-INSPIRED "I WANT TO..." ACTION PATHWAYS */}
      <section
        data-reveal-section
        className="reveal-section w-full border-t border-[#2A2A2A] bg-[#0A0A0A]/85 px-4 py-16 sm:px-6 lg:px-10 lg:py-20"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#AA88FF]">
              IMMEDIATE ACTION PATHWAYS
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              I want to...
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="axon-card flex flex-col justify-between rounded-xl p-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA88FF]">
                01 // VERIFY CONTENT
              </span>
              <h3 className="mt-2 text-base font-bold text-white">
                Check if it&apos;s a scam
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8A8A8A]">
                Analyze suspicious SMS, WhatsApp chats, payment screenshots, or unknown website links before clicking or paying.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <PrimaryButton onClick={() => onOpenTool('shield')}>
                <span>Check Message</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </PrimaryButton>
              <SecondaryButton onClick={() => onOpenTool('links')}>
                <span>Check Link</span>
              </SecondaryButton>
            </div>
          </div>

          <div className="axon-card flex flex-col justify-between rounded-xl border-[#FF5252]/35 p-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5252]">
                02 // EMERGENCY RESPONSE
              </span>
              <h3 className="mt-2 text-base font-bold text-white">
                Get help — I&apos;ve been scammed
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8A8A8A]">
                Follow our step-by-step emergency checklist, call 1930 immediately, or stop a fake Digital Arrest video call.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenPanicMode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF5252] px-4 py-3 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-rose-400"
              >
                <span>Open Panic Mode</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <SecondaryButton onClick={() => onOpenTool('digital-arrest')}>
                <span>Digital Arrest</span>
              </SecondaryButton>
            </div>
          </div>

          <div className="axon-card flex flex-col justify-between rounded-xl p-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#35D39A]">
                03 // FAMILY &amp; CALLER TRUST
              </span>
              <h3 className="mt-2 text-base font-bold text-white">
                Verify callers &amp; protect family
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8A8A8A]">
                Verify whether an incoming bank or government caller is genuine, or connect your family in real time with FamilyShield.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <PrimaryButton onClick={() => onOpenTool('trustcheck')}>
                <span>TrustCheck AI</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </PrimaryButton>
              <SecondaryButton onClick={() => onOpenTool('family')}>
                <span>FamilyShield</span>
              </SecondaryButton>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: AI CYBERSECURITY TOOLS (Full-width) */}
      <section
        data-slide-index={1}
        data-reveal-section
        className="reveal-section w-full border-t border-[#2A2A2A] px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#AA88FF]">
              SLIDE 02 • AI SUITE
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              INTELLIGENT DIGITAL PROTECTION
            </h2>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A8A8A]">
            02 / 03
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ToolCard
            code="CARD 01"
            title="PAUSE & CHECK"
            description="AI-powered scam message, screenshot, suspicious call and link analysis."
            actionLabel="OPEN SCAM CHECKER"
            icon={SearchCheck}
            onClick={() => onOpenTool('shield')}
          />
          <ToolCard
            code="CARD 02"
            title="TRUSTCHECK AI"
            description="Assess suspicious callers and verify claimed identities using independent evidence."
            actionLabel="OPEN TRUSTCHECK"
            icon={UserCheck}
            onClick={() => onOpenTool('trustcheck')}
          />
          <ToolCard
            code="CARD 03"
            title="CYBERTRACE AI"
            description="Organize digital evidence and support lawful cybercrime investigation workflows."
            actionLabel="OPEN CYBERTRACE"
            icon={MapPin}
            onClick={() => onOpenTool('cybertrace')}
          />
          <ToolCard
            code="CARD 04"
            title="AI VOICE ASSISTANT"
            description="Talk to an AI assistant about suspicious calls, messages and online threats."
            actionLabel="TALK TO AI"
            icon={Mic}
            onClick={() => onOpenTool('voice')}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2A2A2A] bg-[#111111] px-4 py-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A8A8A]">
            ADDITIONAL PROTECTION MODULES:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenTool('links')}
              className="inline-flex items-center gap-1.5 rounded border border-[#2A2A2A] bg-[#171717] px-3 py-1.5 text-[11px] font-semibold text-[#DDDDDD] hover:border-[#AA88FF]"
            >
              <Link2 className="h-3.5 w-3.5 text-[#AA88FF]" />
              <span>LINK SHIELD</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTool('digital-arrest')}
              className="inline-flex items-center gap-1.5 rounded border border-[#2A2A2A] bg-[#171717] px-3 py-1.5 text-[11px] font-semibold text-[#DDDDDD] hover:border-[#AA88FF]"
            >
              <VideoOff className="h-3.5 w-3.5 text-[#F5B942]" />
              <span>DIGITAL ARREST</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTool('safety')}
              className="inline-flex items-center gap-1.5 rounded border border-[#2A2A2A] bg-[#171717] px-3 py-1.5 text-[11px] font-semibold text-[#DDDDDD] hover:border-[#AA88FF]"
            >
              <BarChart3 className="h-3.5 w-3.5 text-[#35D39A]" />
              <span>MY SAFETY</span>
            </button>
            <button
              type="button"
              onClick={onOpenPanicMode}
              className="inline-flex items-center gap-1.5 rounded border border-[#FF5252]/40 bg-[#FF5252]/10 px-3 py-1.5 text-[11px] font-bold text-[#FF5252] hover:bg-[#FF5252] hover:text-black"
            >
              <AlertOctagon className="h-3.5 w-3.5" />
              <span>PANIC MODE</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: FAMILYSHIELD + FOOTER (Full-width) */}
      <section
        data-slide-index={2}
        data-reveal-section
        className="reveal-section w-full border-t border-[#2A2A2A] bg-[#0A0A0A]/85 px-4 pt-16 pb-12 sm:px-6 lg:px-10 lg:pt-24"
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#AA88FF]">
              SAFETY IS STRONGER TOGETHER.
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Protect the people who matter.
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#8A8A8A] sm:text-sm">
              Connect trusted family members and help each other respond to suspicious activity and emergencies.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <PrimaryButton onClick={() => onOpenTool('family')}>
                <Users className="h-4 w-4" />
                <span>OPEN FAMILYSHIELD</span>
              </PrimaryButton>
              <SecondaryButton onClick={onOpenPanicMode}>
                <AlertOctagon className="h-4 w-4 text-[#FF5252]" />
                <span>EMERGENCY SOS</span>
              </SecondaryButton>
            </div>
          </div>

          <div className="cyber-surface rounded-2xl p-5 lg:col-span-7">
            {group ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A2A] pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#AA88FF]">
                      CONNECTED FAMILY GROUP
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      {group.name} ({group.members.length} members)
                    </h3>
                  </div>
                  <RiskBadge level="GREEN" label="REAL-TIME SYNC ACTIVE" />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {group.members.slice(0, 4).map((m) => (
                    <FamilyMemberCard
                      key={m.id}
                      name={m.name}
                      relationship={m.relationship}
                      role={m.role}
                      isOnline={m.isOnline}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div className="rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-2.5">
                    <span className="text-[10px] text-[#8A8A8A]">SOS ALERTS</span>
                    <p className="mt-1 font-bold text-[#FF5252]">
                      {group.sosAlerts?.length || 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-2.5">
                    <span className="text-[10px] text-[#8A8A8A]">SCAM ALERTS</span>
                    <p className="mt-1 font-bold text-[#F5B942]">
                      {group.scamAlerts?.length || 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-2.5">
                    <span className="text-[10px] text-[#8A8A8A]">CHECK-INS</span>
                    <p className="mt-1 font-bold text-[#AA88FF]">
                      {group.checkIns?.length || 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-2.5">
                    <span className="text-[10px] text-[#8A8A8A]">LOCATIONS</span>
                    <p className="mt-1 font-bold text-[#35D39A]">
                      {group.locations?.length || 0}
                    </p>
                  </div>
                </div>

                {group.timeline?.[0] && (
                  <div className="flex items-center gap-2 rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 py-2 text-[11px] text-[#DDDDDD]">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#AA88FF]" />
                    <span className="truncate">{group.timeline[0].text}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#AA88FF]">
                    PRIVATE FAMILY NETWORK
                  </span>
                  <RiskBadge level="GREY" label="SIGN IN REQUIRED" />
                </div>
                <p className="text-xs leading-relaxed text-[#8A8A8A]">
                  Sign in or create a private FamilyShield account to connect family members, share verified scam alerts with consent, send SOS signals, and run safety check-ins.
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-3 text-xs text-[#DDDDDD]">
                    <Bell className="h-4 w-4 text-[#AA88FF]" />
                    <span>Real-time scam alerts &amp; SOS</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-3 text-xs text-[#DDDDDD]">
                    <MapPin className="h-4 w-4 text-[#35D39A]" />
                    <span>Opt-in location sharing</span>
                  </div>
                </div>
                <SecondaryButton onClick={() => onOpenTool('family')} className="w-full">
                  <span>SIGN IN OR JOIN FAMILY GROUP</span>
                </SecondaryButton>
              </div>
            )}
          </div>
        </div>

        <footer className="mt-14 flex w-full flex-wrap items-center justify-between gap-3 border-t border-[#2A2A2A] pt-6 text-[10px] uppercase tracking-[0.18em] text-[#8A8A8A]">
          <span>PAUSE &amp; CHECK • INDIA CYBER CRIME HELPLINE 1930</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onReplayTour}
              className="transition hover:text-[#AA88FF]"
            >
              REPLAY PRODUCT TOUR
            </button>
            <span>03 / 03</span>
          </div>
        </footer>
      </section>
    </div>
  );
}
