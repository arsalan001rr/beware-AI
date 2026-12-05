import {
  ShieldCheck,
  Home,
  SearchCheck,
  UserCheck,
  Users,
  MapPin,
  Mic,
  Link2,
  VideoOff,
  BarChart3,
  AlertOctagon,
  Settings,
  HelpCircle,
  X,
  Lock,
} from 'lucide-react';

export default function Sidebar({
  activeNav,
  onSelectNav,
  onOpenPanicMode,
  onOpenSettings,
  onOpenTour,
  historyCount,
  isMobileOpen,
  onCloseMobile,
}) {
  const mainItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'shield', label: 'Scam Checker', icon: SearchCheck },
    { id: 'trustcheck', label: 'TrustCheck AI', icon: UserCheck, badge: 'NEW' },
    { id: 'family', label: 'FamilyShield', icon: Users, badge: 'SYNC' },
    { id: 'cybertrace', label: 'CyberTrace AI', icon: MapPin, badge: 'PRO' },
    { id: 'voice', label: 'Pause AI', icon: Mic, badge: 'LIVE' },
    { id: 'links', label: 'Link Shield', icon: Link2 },
    { id: 'digital-arrest', label: 'Digital Arrest Protection', icon: VideoOff },
    {
      id: 'safety',
      label: 'My Safety',
      icon: BarChart3,
      badge: historyCount > 0 ? String(historyCount) : null,
    },
  ];

  const handleNavClick = (id) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#101B2C] px-4 py-5 text-slate-300">
      <div>
        {/* Brand */}
        <div className="mb-5 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-white">
                Pause &amp; Check
              </span>
              <span className="block text-[11px] text-[#19D3B4]">
                AI Scam &amp; Panic Shield
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Menu */}
        <div className="mb-4">
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Navigation
          </p>
          <nav className="space-y-1">
            {mainItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35'
                      : 'text-slate-300 hover:bg-[#142238] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#19D3B4]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded-full bg-[#19D3B4]/20 px-2 py-0.5 text-[10px] font-bold text-[#19D3B4]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Panic Mode Nav Item */}
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenPanicMode();
              }}
              className="mt-2 flex w-full items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2.5 text-left text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
            >
              <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
              <span>Panic Mode</span>
            </button>
          </nav>
        </div>

        {/* System Menu */}
        <div>
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            System
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenSettings();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-300 transition hover:bg-[#142238] hover:text-white"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span>API &amp; Shield Settings</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenTour();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-300 transition hover:bg-[#142238] hover:text-white"
            >
              <HelpCircle className="h-4 w-4 text-slate-400" />
              <span>Quick Guide Tour</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Security Badge */}
      <div className="rounded-xl border border-white/10 bg-[#142238] p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#19D3B4]">
          <Lock className="h-3.5 w-3.5" />
          <span>Privacy-First Shield</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
          API keys stay on the server. Screenshots are never stored in history.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 border-r border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
