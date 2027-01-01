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
  ArrowRight,
} from 'lucide-react';
import { BrandLogo } from './ui/AxonPrimitives.jsx';
import { SUPPORTED_LANGUAGES, useI18n } from '../utils/i18nData.js';

const TOOL_MENU_ITEMS = [
  { id: 'upi-bank', label: 'UPI ID Checker', desc: 'Validate VPA, bank handle & reports', Icon: QrCode },
  { id: 'bank-checker', label: 'Bank Account & IFSC', desc: 'Branch metadata & SHA-256 check', Icon: Landmark },
  { id: 'family', label: 'Family Impersonation Shield', desc: 'Passphrase, callbacks & live circle', Icon: Users },
  { id: 'shield', label: 'AI Scam Message Detector', desc: 'Analyze SMS, WhatsApp & screenshots', Icon: MessageSquareWarning },
  { id: 'phone', label: 'Phone Number Checker', desc: 'Country code & threat intel check', Icon: Phone },
  { id: 'links', label: 'Website & URL Checker', desc: 'Inspect phishing links safely', Icon: Link2 },
  { id: 'trustcheck', label: 'TrustCheck Caller AI', desc: 'Independent caller verification', Icon: UserCheck },
  { id: 'voice', label: 'Voice Safety Assistant', desc: 'Real-time AI guidance on calls', Icon: Mic },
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
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const { lang, setLang, t } = useI18n();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const scrollToHomeSection = (sectionId) => {
    setToolsOpen(false);
    setMobileOpen(false);
    if (activeView !== 'home') {
      onNavigateView('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const solidHeader = scrolled || activeView !== 'home';

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
        solidHeader
          ? 'border-b border-white/10 bg-[#0F1D2E]/94 shadow-lg shadow-black/20 backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[84px] w-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <BrandLogo onClick={() => navigate('home')} />

        {/* Desktop Minimal Editorial Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          <button
            type="button"
            onClick={() => scrollToHomeSection('philosophy')}
            className="text-[13px] font-normal tracking-wide text-[#E6ECF8]/85 transition hover:text-white"
          >
            {t('navPhilosophy')}
          </button>

          {/* Security Tools Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={toolsOpen}
              onClick={() => setToolsOpen((v) => !v)}
              className={`inline-flex items-center gap-1 text-[13px] font-normal tracking-wide transition ${
                ['upi-bank', 'bank-checker', 'family', 'shield', 'phone', 'links', 'trustcheck', 'voice', 'cybertrace', 'tools'].includes(activeView)
                  ? 'text-[#5496FF]'
                  : 'text-[#E6ECF8]/85 hover:text-white'
              }`}
            >
              <span>{t('navTools')}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {toolsOpen && (
              <div className="absolute top-full left-0 mt-4 w-[560px] rounded-2xl border border-white/15 bg-[#0F1D2E] p-3.5 shadow-2xl shadow-black/60">
                <div className="grid grid-cols-2 gap-1.5">
                  {TOOL_MENU_ITEMS.map((item) => {
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className="flex items-start gap-2.5 rounded-xl p-2.5 text-left transition hover:bg-white/[0.06]"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2E7BFF]/35 bg-[#08111E] text-[#5496FF]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{item.label}</p>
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
                    className="w-full rounded-lg px-3 py-1.5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5496FF] hover:bg-white/5"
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
            aria-current={activeView === 'library' ? 'page' : undefined}
            className={`text-[13px] font-normal tracking-wide transition ${
              activeView === 'library' ? 'text-[#5496FF]' : 'text-[#E6ECF8]/85 hover:text-white'
            }`}
          >
            {t('navAwareness')}
          </button>

          <button
            type="button"
            onClick={() => navigate('emergency')}
            aria-current={activeView === 'emergency' ? 'page' : undefined}
            className={`text-[13px] font-normal tracking-wide transition ${
              activeView === 'emergency' ? 'text-[#FF7875]' : 'text-[#E6ECF8]/85 hover:text-[#FF7875]'
            }`}
          >
            {t('navEmergency')}
          </button>

          <button
            type="button"
            onClick={() => navigate('about')}
            aria-current={activeView === 'about' ? 'page' : undefined}
            className={`text-[13px] font-normal tracking-wide transition ${
              activeView === 'about' ? 'text-[#5496FF]' : 'text-[#E6ECF8]/85 hover:text-white'
            }`}
          >
            {t('navAbout')}
          </button>
        </nav>

        {/* Right Actions — Language toggle + Nio solid pill CTA + utility buttons */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center sm:inline-flex">
            <label htmlFor="desktop-lang-select" className="sr-only">
              Select language
            </label>
            <select
              id="desktop-lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Select language"
              className="rounded-full border border-white/15 bg-[#08111E] px-3 py-1.5 text-[11px] font-semibold text-[#E6ECF8] transition hover:border-[#2E7BFF] focus:border-[#2E7BFF] focus:outline-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenPanicMode}
            title="Emergency Scam Response (1930)"
            aria-label="Open emergency scam response"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4D4F]/45 bg-[#FF4D4F]/12 px-3 py-2 text-[11px] font-semibold text-[#FF7875] transition hover:bg-[#FF4D4F] hover:text-white"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">SOS 1930</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#E6ECF8] transition hover:border-[#2E7BFF]"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => navigate('upi-bank')}
            className="hidden items-center gap-2 rounded-full bg-[#2E7BFF] px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-lg shadow-[#2E7BFF]/25 transition hover:bg-[#5496FF] sm:inline-flex"
          >
            <span>{t('navCheckNow')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[82vh] overflow-y-auto border-t border-white/10 bg-[#0F1D2E] px-5 py-5 lg:hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-1">
              <label
                htmlFor="mobile-lang-select"
                className="text-[11px] font-semibold uppercase tracking-wider text-[#9DB0CE]"
              >
                Language
              </label>
              <select
                id="mobile-lang-select"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="rounded-full border border-white/15 bg-[#08111E] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#2E7BFF] focus:outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => navigate('upi-bank')}
              className="w-full rounded-full bg-[#2E7BFF] px-5 py-3 text-center text-xs font-semibold tracking-wide text-white"
            >
              {t('navCheckNow')} — UPI &amp; Bank Safety
            </button>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {TOOL_MENU_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="rounded-xl border border-white/10 bg-[#08111E] px-3.5 py-2.5 text-left text-xs font-medium text-white"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigate('library')}
                className="rounded-full border border-white/15 px-3 py-2 text-center text-xs text-[#9DB0CE]"
              >
                Awareness
              </button>
              <button
                type="button"
                onClick={() => navigate('emergency')}
                className="rounded-full border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-3 py-2 text-center text-xs font-semibold text-[#FF7875]"
              >
                1930 Help
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="rounded-full border border-white/15 px-3 py-2 text-center text-xs text-[#9DB0CE]"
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
