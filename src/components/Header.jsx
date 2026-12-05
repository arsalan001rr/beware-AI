import { useState } from 'react';
import {
  ShieldCheck,
  Settings,
  PhoneCall,
  Cpu,
  WifiOff,
  Menu,
  X,
  AlertOctagon,
  Mic,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home' },
  { id: 'shield', label: 'Check for Scams' },
  { id: 'trustcheck', label: 'TrustCheck AI' },
  { id: 'family', label: 'FamilyShield' },
  { id: 'cybertrace', label: 'CyberTrace AI' },
  { id: 'voice', label: 'Pause AI' },
  { id: 'links', label: 'Link Shield' },
  { id: 'digital-arrest', label: 'Digital Arrest' },
  { id: 'safety', label: 'My Safety' },
];

export default function Header({
  activeNav,
  onSelectNav,
  serverStatus,
  mode,
  onOpenSettings,
  onOpenPanicMode,
  onOpenVoiceAssistant,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAiActive =
    mode !== 'offline' && serverStatus?.reachable && serverStatus?.configured;

  const handleNav = (id) => {
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#101B2C]/95 backdrop-blur-md">
      {/* Top Helpline & Advisory Strip (ScamShield-style top bar) */}
      <div className="w-full border-b border-slate-800/70 bg-[#080F1C] px-4 py-1.5 text-center text-[11px] text-slate-300 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>
            Official authorities never ask for OTPs or money transfers on a call.
          </span>
          <a
            href="tel:1930"
            className="inline-flex items-center gap-1 font-bold text-[#19D3B4] hover:underline"
          >
            <PhoneCall className="h-3 w-3" />
            <span>Call 1930 (24/7 India Cyber Helpline)</span>
          </a>
        </div>
      </div>

      {/* Main Horizontal Navigation Bar */}
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-white sm:text-base">
              Pause &amp; Check
            </span>
            <span className="block text-[10px] text-[#19D3B4]">
              AI Scam &amp; Panic Shield
            </span>
          </div>
        </button>

        {/* Desktop Horizontal Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenVoiceAssistant}
            className="hidden items-center gap-1.5 rounded-xl border border-[#19D3B4]/40 bg-[#19D3B4]/15 px-3 py-2 text-xs font-bold text-[#19D3B4] transition hover:bg-[#19D3B4]/25 md:inline-flex"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Pause AI</span>
          </button>

          <button
            type="button"
            onClick={onOpenPanicMode}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-2 text-xs font-extrabold text-white shadow-[0_0_16px_rgba(244,63,94,0.35)] transition hover:bg-rose-400"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">I&apos;ve Been Scammed</span>
            <span className="sm:hidden">SOS</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="View or change analysis engine settings"
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition 2xl:inline-flex ${
              isAiActive
                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-500/35 bg-amber-500/15 text-amber-300'
            }`}
          >
            {isAiActive ? (
              <>
                <Cpu className="h-3 w-3" />
                <span>AI Ready</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" />
                <span>{mode === 'offline' ? 'Offline' : 'Fallback'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 sm:px-3"
          >
            <Settings className="h-4 w-4 text-slate-300" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:bg-white/10 xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Dropdown Navigation (< xl) */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-[#080F1C] px-4 py-3 xl:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35'
                      : 'bg-[#101B2C] text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
