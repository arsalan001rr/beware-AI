import { useState } from 'react';
import {
  ShieldCheck,
  QrCode,
  Landmark,
  Users,
  MessageSquareWarning,
  Phone,
  Link2,
  Mic,
  MapPin,
  UserCheck,
  ArrowRight,
  Mail,
  Lock,
  FileText,
  AlertTriangle,
} from 'lucide-react';

export default function InfoPagesView({ page = 'about', onNavigateView }) {
  const [contactName, setContactName] = useState('');
  const [contactTopic, setContactTopic] = useState('General Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState('');
  const [contactBusy, setContactBusy] = useState(false);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus('');
    setContactBusy(true);
    try {
      const res = await fetch('/api/admin?action=submit-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName || 'Anonymous User',
          topic: contactTopic,
          message: contactMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactStatus(data.error || 'Could not submit message.');
      } else {
        setContactStatus(data.message);
        setContactName('');
        setContactMessage('');
      }
    } catch {
      setContactStatus('Server unreachable right now. For cyber fraud emergencies, dial 1930 or visit cybercrime.gov.in.');
    } finally {
      setContactBusy(false);
    }
  };

  if (page === 'tools') {
    const tools = [
      {
        id: 'upi-bank',
        title: 'UPI ID Checker',
        desc: 'Validate UPI VPA syntax, inspect PSP bank handles, flag impersonation terms, and query moderated reports with source attribution.',
        Icon: QrCode,
      },
      {
        id: 'bank-checker',
        title: 'Bank Account & IFSC Checker',
        desc: 'Mask account digits with SHA-256 digests and resolve verified public branch routing details via authorized IFSC metadata.',
        Icon: Landmark,
      },
      {
        id: 'family',
        title: 'Family Impersonation Shield',
        desc: 'Detect scammers impersonating parents, siblings, friends, relatives, classmates, or bank staff—plus live FamilyShield SOS circles.',
        Icon: Users,
      },
      {
        id: 'shield',
        title: 'AI Scam Message Detector',
        desc: 'Analyze SMS, WhatsApp chats, emails, and screenshots for urgency manipulation and phishing indicators with clear AI estimate labels.',
        Icon: MessageSquareWarning,
      },
      {
        id: 'phone',
        title: 'Phone Number Checker',
        desc: 'Validate international E.164 country codes, spot official helplines (1930), and inspect authorized threat feeds safely.',
        Icon: Phone,
      },
      {
        id: 'links',
        title: 'Website & URL Checker',
        desc: 'Inspect deceptive lookalike bank/govt URLs and Google Safe Browsing reputation without opening or rendering the target website.',
        Icon: Link2,
      },
      {
        id: 'trustcheck',
        title: 'TrustCheck Caller Verification',
        desc: 'Assess claimed callers or businesses against independent official sources without trusting caller ID alone.',
        Icon: UserCheck,
      },
      {
        id: 'voice',
        title: 'BEWARE AI Real-Time Voice Shield',
        desc: 'Speak calmly with an AI digital safety companion during a stressful call using Gemini Live audio or browser fallback.',
        Icon: Mic,
      },
      {
        id: 'cybertrace',
        title: 'CyberTrace Forensics Workspace',
        desc: 'Structure call/transaction evidence and perform lawful IP region checks for cybercrime reporting.',
        Icon: MapPin,
      },
    ];

    return (
      <div className="space-y-6">
        <section className="cyber-surface rounded-2xl p-6">
          <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
            COMPLETE SECURITY SUITE
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
            All BEWARE AI Protection Tools
          </h2>
          <p className="mt-1.5 text-xs text-[#9DB0CE] sm:text-sm">
            Every tool follows our zero-secrets policy: never enter UPI PINs, OTPs, banking passwords, or CVVs.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => {
            const Icon = t.Icon;
            return (
              <div key={t.id} className="axon-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2E7BFF]/35 bg-[#0B1325] text-[#5496FF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{t.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE]">{t.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateView(t.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5496FF] hover:text-white"
                >
                  <span>Open Tool</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="cyber-surface rounded-2xl p-6 lg:col-span-7">
          <p className="font-mono-tech flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
            <Mail className="h-3.5 w-3.5" />
            <span>CONTACT &amp; USER FEEDBACK</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
            Reach the BEWARE AI Team
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE]">
            Share product feedback, report a false positive, or suggest new Indian scam patterns to cover in our Awareness Library. For active fraud emergencies, call <strong>1930</strong> immediately rather than using this form.
          </p>

          <form onSubmit={handleContactSubmit} className="mt-5 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Your Name (optional)"
                aria-label="Your name"
                className="rounded-xl border border-white/15 bg-[#060B18] px-4 py-2.5 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
              />
              <select
                value={contactTopic}
                onChange={(e) => setContactTopic(e.target.value)}
                aria-label="Feedback topic"
                className="rounded-xl border border-white/15 bg-[#060B18] px-4 py-2.5 text-xs text-white focus:border-[#2E7BFF] focus:outline-none"
              >
                <option>General Inquiry</option>
                <option>Report False Positive</option>
                <option>Suggest New Scam Pattern</option>
                <option>Security / Privacy Concern</option>
              </select>
            </div>
            <textarea
              rows={4}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              required
              placeholder="Write your feedback or question here (never include OTPs, UPI PINs, or banking passwords)."
              aria-label="Feedback message"
              className="w-full rounded-xl border border-white/15 bg-[#060B18] px-4 py-3 text-xs text-white placeholder-[#9DB0CE]/50 focus:border-[#2E7BFF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={contactBusy}
              className="rounded-xl bg-[#2E7BFF] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF] disabled:opacity-50"
            >
              {contactBusy ? 'Sending...' : 'Send Feedback'}
            </button>
            {contactStatus && <p className="text-xs text-[#4ADE80]">{contactStatus}</p>}
          </form>
        </section>

        <aside className="cyber-surface space-y-4 rounded-2xl p-6 lg:col-span-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Official India Fraud Channels
          </h3>
          <p className="text-xs leading-relaxed text-[#9DB0CE]">
            BEWARE AI is an educational and early-verification platform. Official financial fraud freeze requests must go directly through India&apos;s statutory channels:
          </p>
          <div className="rounded-xl border border-[#FF4D4F]/35 bg-[#FF4D4F]/10 p-4 text-xs">
            <p className="font-bold text-[#FF7875]">National Cyber Crime Helpline</p>
            <p className="mt-1 text-lg font-extrabold text-white">Dial 1930</p>
            <p className="mt-2 text-[#E6ECF8]">Portal: https://cybercrime.gov.in/</p>
          </div>
          <p className="text-xs text-[#9DB0CE]">
            Plus always contact your issuing bank directly using the number printed inside your official mobile app or on the reverse of your payment card.
          </p>
        </aside>
      </div>
    );
  }

  if (page === 'privacy') {
    return (
      <section className="cyber-surface space-y-4 rounded-2xl p-6 text-xs leading-relaxed text-[#E6ECF8] sm:text-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#5496FF]">
          <Lock className="h-4 w-4" />
          <span>PRIVACY POLICY</span>
        </div>
        <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
          Privacy-First Architecture &amp; Zero-Secret Retention
        </h2>
        <p><strong>1. Zero Collection of Banking Secrets:</strong> BEWARE AI never requests, accepts, or stores UPI PINs, ATM PINs, OTPs, CVVs, netbanking passwords, or card numbers.</p>
        <p><strong>2. Cryptographic Masking &amp; Encryption:</strong> Traffic uses HTTPS/TLS in transit. Bank account numbers are masked (`••••1234`) and hashed with SHA-256 on the server solely for suspect-report comparison—plaintext account numbers are never stored.</p>
        <p><strong>3. Data Minimization &amp; User Deletion Rights (India DPDP Alignment):</strong> Message scan history and Family Passphrase examples remain strictly in your browser (`localStorage`), and screenshots are analyzed transiently in memory without persistent image storage. You can erase all local history, settings, and session tokens anytime via <strong>Settings → Delete Local Data</strong>.</p>
        <p><strong>4. Third-Party Services:</strong> When AI analysis or optional reputation checks run, sanitized prompts or public identifiers (e.g., 11-character IFSC codes) may be sent to configured authorized providers (Google Gemini API, Razorpay Public IFSC Directory, or Google Safe Browsing).</p>
        <p><strong>5. Consent Notice:</strong> By submitting a suspect identifier or feedback note, you consent to moderation processing of only the non-secret identifier and description provided.</p>
      </section>
    );
  }

  if (page === 'terms') {
    return (
      <section className="cyber-surface space-y-4 rounded-2xl p-6 text-xs leading-relaxed text-[#E6ECF8] sm:text-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#5496FF]">
          <FileText className="h-4 w-4" />
          <span>TERMS &amp; CONDITIONS</span>
        </div>
        <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
          Terms of Use — BEWARE AI
        </h2>
        <p><strong>1. Assistive Information Only:</strong> BEWARE AI provides automated heuristic checks, AI estimates, and educational resources to help users pause and verify suspicious communications.</p>
        <p><strong>2. No Legal or Financial Guarantee:</strong> Use of BEWARE AI does not guarantee the authenticity, safety, or solvency of any merchant, caller, UPI ID, bank account, or website. Users remain responsible for verifying transactions directly inside official banking channels.</p>
        <p><strong>3. Lawful Use &amp; Abuse Prevention:</strong> Automated scraping, harassment, submitting false defamation reports, or probing administrative endpoints without authorization is strictly prohibited and subject to rate limiting.</p>
      </section>
    );
  }

  if (page === 'disclaimer') {
    return (
      <section className="cyber-surface space-y-4 rounded-2xl p-6 text-xs leading-relaxed text-[#E6ECF8] sm:text-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FF7A2F]">
          <AlertTriangle className="h-4 w-4" />
          <span>LIMITATIONS &amp; DISCLAIMER</span>
        </div>
        <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
          Honest Verification Boundaries
        </h2>
        <p><strong>1. No Direct Access to NPCI, RBI, I4C, or Bank Databases:</strong> BEWARE AI is an independent cybersecurity platform. It has NO direct integration with NPCI, RBI, I4C/1930, UIDAI, or private core banking systems.</p>
        <p><strong>2. Reported vs. Confirmed Activity:</strong> Matches inside moderated user reports indicate reported complaints only and must not be treated as legal proof of guilt. Conversely, a &quot;No Match&quot; outcome does NOT mean an identifier is safe.</p>
        <p><strong>3. AI Assessments Are Estimates:</strong> Gemini AI verdicts on messages, screenshots, and callers are probabilistic estimates and may miss novel scams or flag benign phrasing.</p>
        <p><strong>4. Emergencies:</strong> In any active financial fraud situation, immediately contact your bank through official channels, dial <strong>1930</strong>, and report at <strong>https://cybercrime.gov.in/</strong>.</p>
      </section>
    );
  }

  // Default: About BEWARE AI
  return (
    <section className="cyber-surface space-y-5 rounded-2xl p-6">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#5496FF]">
        <ShieldCheck className="h-4 w-4" />
        <span>ABOUT BEWARE AI</span>
      </div>
      <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
        Stop. Check. Stay Safe. — Built to Interrupt Panic-Driven Fraud
      </h2>
      <p className="text-xs leading-relaxed text-[#E6ECF8] sm:text-sm">
        Modern cyber scams in India succeed not because people are careless, but because fraudsters engineer panic—impersonating CBI officers, bank fraud desks, or panicked family members using cloned voices. BEWARE AI gives families, students, professionals, and senior citizens one calm place to verify UPI IDs, bank IFSC metadata, suspicious calls, links, and messages before transferring money.
      </p>
      <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
          <p className="text-xs font-bold text-[#5496FF]">Honest Verification</p>
          <p className="mt-1.5 text-xs text-[#9DB0CE]">
            Every check cites its exact data source, timestamp, and limitations instead of fabricating false safety guarantees.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
          <p className="text-xs font-bold text-[#4ADE80]">Family-First Protection</p>
          <p className="mt-1.5 text-xs text-[#9DB0CE]">
            Dedicated defense against parent, sibling, friend, classmate, and bank impersonation—plus live FamilyShield SOS coordination.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#060B18] p-4">
          <p className="text-xs font-bold text-[#FF7A2F]">Direct India 1930 Pathways</p>
          <p className="mt-1.5 text-xs text-[#9DB0CE]">
            Instant golden-hour guidance connecting victims to 1930, cybercrime.gov.in, and official bank freeze channels.
          </p>
        </div>
      </div>
    </section>
  );
}
