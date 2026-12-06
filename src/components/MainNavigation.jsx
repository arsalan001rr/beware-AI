import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  AlertOctagon,
  Settings,
  Menu,
  X,
  QrCode,
  Landmark,
  Users,
  MessageSquareWarning,
  Phone,
  Link2,
  Mic,
  UserCheck,
  MapPin,
  SearchCheck,
} from 'lucide-react';
import { BrandLogo } from './ui/AxonPrimitives.jsx';

const TOOL_MENU_ITEMS = [
  { id: 'upi-bank', label: 'UPI ID Checker', desc: 'Validate VPA & suspect reports', Icon: QrCode },
  { id: 'bank-checker', label: 'Bank Account & IFSC', desc: 'Branch metadata & hashed check', Icon: Landmark },
  { id: 'family', label: 'Family Impersonation Shield', desc: 'Passphrase, callbacks & live circle', Icon: Users },
  { id: 'shield', label: 'AI Scam Message Detector', desc: 'Analyze SMS, WhatsApp & screenshots', Icon: MessageSquareWarning },
  { id: 'phone', label: 'Phone Number Checker', desc: 'Country code & threat intel check', Icon: Phone },
  { id: 'links', label: 'Website & URL Checker', desc: 'Inspect phishing links safely', Icon: Link2 },
  { id: 'trustcheck', label: 'TrustCheck Caller AI', desc: 'Independent organisation verification', Icon: UserCheck },
  { id: 'voice', label: 'Voice Safety Assistant', desc: 'Real-time AI guidance during calls', Icon: Mic },
  { id: 'cybertrace', label: 'CyberTrace Forensics', desc: 'Evidence & IP region intelligence', Icon: MapPin },
];

export default function MainNavigation({
  activeView,
  onNavigateView,
  onOpenSettings,
  onOpenPanicMode,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setToolsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const navigate = (view) => {
    onNavigateView(view);
    setToolsOpen(false);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-40 border-b border-white/10 bg-[#060B18]/88 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <BrandLogo subtitle onClick={() => navigate('home')} />

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`text-xs font-semibold tracking-wide transition ${
              activeView === 'home' ? 'text-[#5496FF]' : 'text-[#9DB0CE] hover:text-white'
            }`}
          >
            Home
          </button>

          {/* Security Tools Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-expanded={toolsOpen}
              onClick={() => setToolsOpen((v) => !v)}
              className={`inline-flex items-center gap-1 text-xs font-semibold tracking-wide transition ${
                ['upi-bank', 'bank-checker', 'family', 'shield', 'phone', 'links', 'trustcheck', 'voice', 'cybertrace', 'tools'].includes(activeView)
                  ? 'text-[#5496FF]'
                  : 'text-[#9DB0CE] hover:text-white'
              }`}
            >
              <span>Security Tools</span>
              <ChevronDown className={`h-3.5 w-3.5 transition ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {toolsOpen && (
              <div className="absolute top-full left-0 mt-3 w-[560px] rounded-2xl border border-white/15 bg-[#0B1325] p-3 shadow-2xl shadow-black/60">
                <div className="grid grid-cols-2 gap-1.5">
                  {TOOL_MENU_ITEMS.map((item) => {
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className="flex items-start gap-2.5 rounded-xl p-2.5 text-left transition hover:bg-[#111C33]"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2E7BFF]/30 bg-[#060B18] text-[#5496FF]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{item.label}</p>
                          <p className="text-[11px] text-[#9DB0CE]">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 border-t border-white/10 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('tools')}
                    className="w-full rounded-lg px-3 py-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-[#5496FF] hover:bg-[#111C33]"
                  >
                    View Complete Tools Directory
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('library')}
            className={`text-xs font-semibold tracking-wide transition ${
              activeView === 'library' ? 'text-[#5496FF]' : 'text-[#9DB0CE] hover:text-white'
            }`}
          >
            Awareness Library
          </button>

          <button
            type="button"
            onClick={() => navigate('emergency')}
            className={`text-xs font-semibold tracking-wide transition ${
              activeView === 'emergency' ? 'text-[#FF7875]' : 'text-[#9DB0CE] hover:text-[#FF7875]'
            }`}
          >
            Emergency 1930
          </button>

          <button
            type="button"
            onClick={() => navigate('about')}
            className={`text-xs font-semibold tracking-wide transition ${
              activeView === 'about' ? 'text-[#5496FF]' : 'text-[#9DB0CE] hover:text-white'
            }`}
          >
            About
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('upi-bank')}
            className="hidden items-center gap-1.5 rounded-lg bg-[#2E7BFF] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#2E7BFF]/25 transition hover:bg-[#5496FF] sm:inline-flex"
          >
            <SearchCheck className="h-3.5 w-3.5" />
            <span>Check Now</span>
          </button>

          <button
            type="button"
            onClick={onOpenPanicMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF4D4F]/50 bg-[#FF4D4F]/15 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#FF7875] transition hover:bg-[#FF4D4F] hover:text-white"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span className="hidden md:inline">SOS</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#0B1325] p-2 text-[#E6ECF8] transition hover:border-[#2E7BFF]"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#0B1325] p-2 text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-white/10 bg-[#0B1325] px-4 py-4 lg:hidden">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => navigate('upi-bank')}
              className="w-full rounded-xl bg-[#2E7BFF] px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-white"
            >
              Check Now — UPI &amp; Bank Safety
            </button>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {TOOL_MENU_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="rounded-xl border border-white/10 bg-[#060B18] px-3.5 py-2.5 text-left text-xs font-semibold text-white"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigate('library')}
                className="rounded-xl border border-white/10 bg-[#060B18] px-3 py-2 text-center text-xs font-semibold text-[#9DB0CE]"
              >
                Library
              </button>
              <button
                type="button"
                onClick={() => navigate('emergency')}
                className="rounded-xl border border-[#FF4D4F]/35 bg-[#FF4D4F]/10 px-3 py-2 text-center text-xs font-bold text-[#FF7875]"
              >
                1930 Help
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="rounded-xl border border-white/10 bg-[#060B18] px-3 py-2 text-center text-xs font-semibold text-[#9DB0CE]"
              >
                About
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
