import { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Award,
} from 'lucide-react';
import ScamSimulator from './ScamSimulator.jsx';

const FALLBACK_GUIDES = [
  {
    id: 'EDU-UPI',
    slug: 'upi-scams',
    title: 'UPI Scams',
    riskTag: 'CRITICAL',
    summary: 'How fake collect requests, screen-share apps, and deceptive VPA handles trick users into authorizing debits.',
    redFlags: [
      'Caller claims you need to enter your UPI PIN to receive money or cashback.',
      'UPI ID contains keywords like "refund", "kyc", "care", or "verify".',
    ],
    prevention: [
      'Never enter your UPI PIN or approve a collect request to receive funds.',
      'Verify the registered banking name shown inside your UPI app before tapping Pay.',
    ],
    ifTargeted: 'Freeze your bank account via your official app, call 1930, and file at cybercrime.gov.in.',
    suggestedTool: 'upi',
  },
  {
    id: 'EDU-QR',
    slug: 'qr-code-scams',
    title: 'QR Code Scams',
    riskTag: 'HIGH',
    summary: 'Malicious QR codes disguised as payment receipts on online marketplaces or fake merchant portals.',
    redFlags: ['Buyer asks you to scan a QR code on WhatsApp to "accept" payment.'],
    prevention: ['QR codes only send money—they can never credit money into your account.'],
    ifTargeted: 'Save the UTR screenshot, call 1930 immediately, and alert your bank.',
    suggestedTool: 'upi',
  },
  {
    id: 'EDU-SUPPORT',
    slug: 'fake-customer-support',
    title: 'Fake Customer Support',
    riskTag: 'HIGH',
    summary: 'Fake helpline numbers listed on search engines or social media impersonating banks, airlines, and couriers.',
    redFlags: ['Support caller asks you to install AnyDesk, TeamViewer, or RustDesk.'],
    prevention: ['Use ONLY numbers found inside your official app or printed on your card.'],
    ifTargeted: 'Disable Wi-Fi/mobile data, uninstall remote-access apps, and call your bank.',
    suggestedTool: 'phone',
  },
  {
    id: 'EDU-ARREST',
    slug: 'digital-arrest-scams',
    title: 'Digital Arrest Scams',
    riskTag: 'CRITICAL',
    summary: 'Coercive video-call extortion impersonating Police, CBI, Customs, or TRAI officials.',
    redFlags: ['Uniformed video caller forbids hanging up and demands "verification" deposits.'],
    prevention: ['Indian Police and Courts NEVER conduct Digital Arrests over video calls.'],
    ifTargeted: 'Hang up immediately, save screenshots, dial 1930, and report on cybercrime.gov.in.',
    suggestedTool: 'digital-arrest',
  },
  {
    id: 'EDU-JOB',
    slug: 'job-scams',
    title: 'Job Scams',
    riskTag: 'HIGH',
    summary: 'Telegram/WhatsApp "prepaid task" schemes and fake HR offers demanding security deposits.',
    redFlags: ['Small initial payouts followed by larger mandatory deposits to unlock earnings.'],
    prevention: ['Real employers never ask candidates to pay deposits to unlock tasks or salaries.'],
    ifTargeted: 'Stop sending money immediately and report all UTRs via 1930.',
    suggestedTool: 'shield',
  },
  {
    id: 'EDU-INVEST',
    slug: 'investment-scams',
    title: 'Investment Scams',
    riskTag: 'HIGH',
    summary: 'Fake institutional trading groups showing fabricated returns before blocking withdrawals.',
    redFlags: ['Guaranteed returns or side-loaded `.apk` trading apps sent on WhatsApp.'],
    prevention: ['Verify brokers on SEBI’s official website and never pay personal mule VPAs.'],
    ifTargeted: 'Preserve group chats and bank statements, then report immediately to 1930.',
    suggestedTool: 'links',
  },
  {
    id: 'EDU-VOICE',
    slug: 'ai-voice-cloning-scams',
    title: 'AI Voice Cloning Scams',
    riskTag: 'MEDIUM',
    summary: 'Synthetic voice audio mimicking parents, siblings, classmates, or relatives in fake emergencies.',
    redFlags: ['Urgent financial request from an unknown number refusing video or passphrase checks.'],
    prevention: ['Always hang up and call the saved original number + verify your Family Passphrase.'],
    ifTargeted: 'Warn your family group and check directly with the impersonated person.',
    suggestedTool: 'family',
  },
  {
    id: 'EDU-PHISH',
    slug: 'phishing-and-fake-links',
    title: 'Phishing & Fake Links',
    riskTag: 'HIGH',
    summary: 'Lookalike bank KYC, e-Challan, and electricity disconnect links capturing credentials.',
    redFlags: ['Domains like `.top`, `.xyz`, `.click` or URL shorteners in urgent SMS alerts.'],
    prevention: ['HTTPS padlocks only mean encrypted traffic—never trust lookalike domains.'],
    ifTargeted: 'Change banking passwords from a clean device and notify your bank.',
    suggestedTool: 'links',
  },
  {
    id: 'EDU-SOCIAL',
    slug: 'social-media-impersonation',
    title: 'Social Media Impersonation',
    riskTag: 'MEDIUM',
    summary: 'Cloned WhatsApp/Instagram accounts of friends or classmates asking for emergency transfers.',
    redFlags: ['Friend texts from a new profile asking for UPI transfer to an unrelated VPA.'],
    prevention: ['Call their original saved number and enable 2FA on WhatsApp and social apps.'],
    ifTargeted: 'Report the impersonator account and warn mutual contacts.',
    suggestedTool: 'family',
  },
];

export default function AwarenessLibraryView({ onOpenTool }) {
  const [guides, setGuides] = useState(FALLBACK_GUIDES);
  const [activeTab, setActiveTab] = useState('guides');
  const [query, setQuery] = useState('');
  const [filterTag, setFilterTag] = useState('ALL');
  const [expandedId, setExpandedId] = useState(FALLBACK_GUIDES[0].id);

  useEffect(() => {
    fetch('/api/admin?action=public-feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.awarenessGuides) && data.awarenessGuides.length > 0) {
          setGuides(data.awarenessGuides);
        }
      })
      .catch(() => {
        // Keep local guides on offline load
      });
  }, []);

  const filtered = guides.filter((g) => {
    const matchesTag = filterTag === 'ALL' || g.riskTag === filterTag;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.summary.toLowerCase().includes(q);
    return matchesTag && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('guides')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
            activeTab === 'guides'
              ? 'bg-[#2E7BFF] text-white'
              : 'border border-white/15 bg-[#08111E] text-[#9DB0CE] hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Scam Awareness Guides ({guides.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('simulator')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
            activeTab === 'simulator'
              ? 'bg-[#2E7BFF] text-white'
              : 'border border-white/15 bg-[#08111E] text-[#9DB0CE] hover:text-white'
          }`}
        >
          <Award className="h-3.5 w-3.5" />
          <span>Interactive Scam Simulator (10)</span>
        </button>
      </div>

      {activeTab === 'simulator' ? (
        <ScamSimulator />
      ) : (
        <>
      <section className="cyber-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tech flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>EDUCATIONAL CENTER // SCAM AWARENESS LIBRARY</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              Learn Every Major Digital Fraud Tactic in India
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#9DB0CE] sm:text-sm">
              Plain-English playbooks covering UPI traps, QR codes, fake customer care, Digital Arrest, jobs, investments, AI voice cloning, phishing links, and social impersonation.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#9DB0CE]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search scam types..."
                aria-label="Search scam awareness library"
                className="w-full rounded-xl border border-white/15 bg-[#060B18] py-2.5 pr-4 pl-9 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none sm:w-56"
              />
            </div>

            <div className="flex gap-1.5">
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFilterTag(tag)}
                  className={`rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                    filterTag === tag
                      ? 'bg-[#2E7BFF] text-white'
                      : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:text-white'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((guide) => {
          const isOpen = expandedId === guide.id;
          return (
            <article
              key={guide.id}
              className="axon-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      guide.riskTag === 'CRITICAL'
                        ? 'bg-[#FF4D4F]/15 text-[#FF7875]'
                        : guide.riskTag === 'HIGH'
                          ? 'bg-[#FF7A2F]/15 text-[#FF9D66]'
                          : 'bg-[#2E7BFF]/15 text-[#5496FF]'
                    }`}
                  >
                    {guide.riskTag}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : guide.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5496FF] hover:text-white"
                  >
                    <span>{isOpen ? 'Less' : 'Read Guide'}</span>
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <h3 className="mt-3 text-base font-bold text-white">{guide.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE]">
                  {guide.summary}
                </p>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-white/10 pt-3 text-xs">
                    <div>
                      <p className="flex items-center gap-1.5 font-bold text-[#FF9D66]">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Key Red Flags</span>
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[#E6ECF8]">
                        {guide.redFlags?.map((rf, i) => (
                          <li key={i}>• {rf}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 font-bold text-[#4ADE80]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>How to Prevent</span>
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[#E6ECF8]">
                        {guide.prevention?.map((pr, i) => (
                          <li key={i}>• {pr}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-[#060B18] p-2.5 text-[11px] text-[#9DB0CE]">
                      <strong className="text-white">If Targeted:</strong> {guide.ifTargeted}
                    </div>
                  </div>
                )}
              </div>

              {onOpenTool && (
                <button
                  type="button"
                  onClick={() => onOpenTool(guide.suggestedTool || 'shield')}
                  className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5496FF] hover:text-white"
                >
                  <span>Test With Security Tool</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </article>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
}
