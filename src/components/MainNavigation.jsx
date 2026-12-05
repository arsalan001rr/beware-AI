import { useState } from 'react';
import { Settings, AlertOctagon, HelpCircle, Menu, X } from 'lucide-react';
import { BrandLogo } from './ui/AxonPrimitives.jsx';

export default function MainNavigation({
  activeView,
  activeSlide,
  onNavigateSlide,
  onNavigateView,
  onReplayTour,
  onOpenSettings,
  onOpenPanicMode,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const slideLinks = [
    { index: 0, label: 'HOME' },
    { index: 1, label: 'AI PROTECTION' },
    { index: 2, label: 'FAMILYSHIELD' },
  ];

  const handleSlide = (idx) => {
    onNavigateSlide(idx);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-30 border-b border-[#2A2A2A] bg-[#0A0A0A]/85 backdrop-blur-md">
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <BrandLogo
          onClick={() => {
            onNavigateSlide(0);
            setMobileOpen(false);
          }}
        />

        {/* Desktop Minimal Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {slideLinks.map((item) => {
            const isActive = activeView === 'home' && activeSlide === item.index;
            return (
              <button
                key={item.index}
                type="button"
                onClick={() => handleSlide(item.index)}
                className={`text-[11px] font-bold uppercase tracking-[0.16em] transition ${
                  isActive
                    ? 'text-[#AA88FF]'
                    : 'text-[#8A8A8A] hover:text-[#DDDDDD]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onReplayTour();
              setMobileOpen(false);
            }}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A8A8A] transition hover:text-[#DDDDDD]"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>HELP / REPLAY TOUR</span>
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPanicMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF5252]/50 bg-[#FF5252]/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF5252] transition hover:bg-[#FF5252] hover:text-black"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">SOS / SCAMMED</span>
            <span className="sm:hidden">SOS</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2A2A] bg-[#111111] p-2 text-[11px] font-semibold uppercase tracking-wider text-[#DDDDDD] transition hover:border-[#AA88FF]/60"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="inline-flex items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#111111] p-2 text-[#DDDDDD] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#2A2A2A] bg-[#0A0A0A] px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-2">
            {slideLinks.map((item) => (
              <button
                key={item.index}
                type="button"
                onClick={() => handleSlide(item.index)}
                className="rounded-lg border border-[#2A2A2A] bg-[#111111] px-3 py-2 text-left text-xs font-bold uppercase tracking-widest text-[#DDDDDD]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onNavigateView('shield');
                setMobileOpen(false);
              }}
              className="rounded-lg border border-[#AA88FF]/40 bg-[#AA88FF]/10 px-3 py-2 text-left text-xs font-bold uppercase tracking-widest text-[#AA88FF]"
            >
              OPEN SCAM CHECKER
            </button>
            <button
              type="button"
              onClick={() => {
                onReplayTour();
                setMobileOpen(false);
              }}
              className="rounded-lg border border-[#2A2A2A] bg-[#111111] px-3 py-2 text-left text-xs font-bold uppercase tracking-widest text-[#8A8A8A]"
            >
              HELP / REPLAY TOUR
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
