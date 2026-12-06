import { useState } from 'react';
import {
  Users,
  PhoneCall,
  KeyRound,
  ShieldAlert,
  CheckCircle2,
  AudioWaveform,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import FamilyShieldView from './FamilyShieldView.jsx';

const PERSONAS = [
  {
    id: 'parents',
    label: 'Parents',
    scenario: 'Urgent call or WhatsApp message from an unfamiliar number claiming to be Mom or Dad in hospital or locked out of UPI.',
    redFlags: [
      'Uses a "new temporary number" because their phone is allegedly broken or battery is dying.',
      'Asks you to send money to a third-party hospital staff/friend UPI ID immediately.',
      'Refuses a normal video call or switches to brief audio with background static.',
    ],
    callbackRule: 'Hang up immediately and dial your parent’s original saved contact number—or call another household member right away.',
  },
  {
    id: 'siblings',
    label: 'Siblings',
    scenario: 'Brother or sister messaging on WhatsApp/Instagram asking for quick rent, ticket, or exam-fee transfer within 5 minutes.',
    redFlags: [
      'Unusual tone, excessive urgency, or excuses for why their own banking app is frozen.',
      'UPI recipient legal name does not match your sibling’s actual full name.',
      'Pressures you not to mention it to parents right now.',
    ],
    callbackRule: 'Call their original saved number directly and ask your private Family Passphrase.',
  },
  {
    id: 'friends',
    label: 'Friends',
    scenario: 'Compromised WhatsApp or cloned Instagram DM asking for a quick ₹5,000–₹25,000 emergency loan to be returned tonight.',
    redFlags: [
      'Claims they lost their wallet or exceeded UPI daily limit and needs you to pay a "vendor" directly.',
      'Sends a QR code or unfamiliar @handle belonging to a stranger.',
    ],
    callbackRule: 'Send a voice note or place a regular cellular call to their saved phone number before opening any payment app.',
  },
  {
    id: 'relatives',
    label: 'Relatives',
    scenario: 'Call claiming an uncle, aunt, or cousin is stranded at customs/airport or detained in a police case.',
    redFlags: [
      'Plays distressed background sounds or uses a cloned voice snippet for 5–10 seconds before handing phone to a fake "officer".',
      'Demands secrecy and immediate UPI/IMPS settlement.',
    ],
    callbackRule: 'Never negotiate over that call. Verify with immediate family members on saved phone numbers.',
  },
  {
    id: 'classmates',
    label: 'College Classmates',
    scenario: 'Fake senior or classmate account on Telegram/Instagram/WhatsApp requesting hostel fee help, event registration, or OTP forwarding.',
    redFlags: [
      'Asks you to forward a 6-digit SMS "verification link" (which actually hijacks your WhatsApp account).',
      'Collects money on a personal VPA instead of an official college portal.',
    ],
    callbackRule: 'Confirm in person, via your official college class group, or by calling their verified saved number.',
  },
  {
    id: 'bank-employees',
    label: 'Bank Employees',
    scenario: 'Caller claiming to be from SBI/HDFC/ICICI/Axis KYC or fraud desk warning your account or card will be blocked tonight.',
    redFlags: [
      'Asks for OTP, UPI PIN, ATM PIN, CVV, or asks you to install AnyDesk/TeamViewer.',
      'Sends an `.apk` file or third-party KYC update link.',
    ],
    callbackRule: 'Disconnect immediately and call ONLY the official helpline printed on the back of your debit/credit card or inside your official bank app.',
  },
];

const CHECKLIST_ITEMS = [
  { id: 'c1', text: 'I paused the conversation and did not open my UPI or banking app yet.' },
  { id: 'c2', text: 'I checked whether the caller refused a video call or used an unfamiliar phone number.' },
  { id: 'c3', text: 'I verified the recipient legal name (or noticed it belongs to a stranger/third party).' },
  { id: 'c4', text: 'I hung up and initiated an independent callback on the saved original number.' },
  { id: 'c5', text: 'I confirmed our secret offline Family Passphrase (or contacted official bank helpline).' },
];

export default function FamilyImpersonationShieldView({ onAuthChange }) {
  const [subMode, setSubMode] = useState('impersonation'); // impersonation | group
  const [selectedPersonaId, setSelectedPersonaId] = useState('parents');
  const [checkedIds, setCheckedIds] = useState([]);
  const [passphraseWord, setPassphraseWord] = useState('MANGO-MONSOON-42');
  const [copiedPhrase, setCopiedPhrase] = useState(false);

  const activePersona = PERSONAS.find((p) => p.id === selectedPersonaId) || PERSONAS[0];

  const toggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const generateNewPhrase = () => {
    const wordsA = ['CEDAR', 'MONSOON', 'LOTUS', 'RIVER', 'PEACOCK', 'SUMMIT', 'DAWN'];
    const wordsB = ['LANTERN', 'HARBOR', 'CORAL', 'BRIDGE', 'BANYAN', 'COMPASS', 'ORBIT'];
    const a = wordsA[Math.floor(Math.random() * wordsA.length)];
    const b = wordsB[Math.floor(Math.random() * wordsB.length)];
    const num = Math.floor(11 + Math.random() * 88);
    setPassphraseWord(`${a}-${b}-${num}`);
  };

  const copyPassphraseGuide = async () => {
    const msg = `Family Safety Rule (BEWARE AI): If anyone ever calls or messages you asking for urgent money or claiming an emergency from a new number, ask them our offline family passphrase before doing anything. Suggested phrase (keep offline, never share on social media): ${passphraseWord}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedPhrase(true);
      setTimeout(() => setCopiedPhrase(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2E7BFF]/30 bg-[#0B1325] px-5 py-4">
        <div>
          <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
            SIGNATURE FEATURE // FAMILY IMPERSONATION SHIELD
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-white sm:text-2xl">
            Stop Impersonation &amp; AI Voice-Clone Scams
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubMode('impersonation')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              subMode === 'impersonation'
                ? 'bg-[#2E7BFF] text-white'
                : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:text-white'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Impersonation Defense</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('group')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              subMode === 'group'
                ? 'bg-[#2E7BFF] text-white'
                : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Live FamilyShield Group</span>
          </button>
        </div>
      </div>

      {subMode === 'group' ? (
        <FamilyShieldView onAuthChange={onAuthChange} />
      ) : (
        <div className="space-y-6">
          {/* 6 Impersonation Personas */}
          <section className="cyber-surface rounded-2xl p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              Select who the caller or sender claims to be:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedPersonaId(persona.id)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    selectedPersonaId === persona.id
                      ? 'bg-[#2E7BFF] text-white shadow-md shadow-[#2E7BFF]/25'
                      : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:border-[#2E7BFF]/50 hover:text-white'
                  }`}
                >
                  {persona.label}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-xl border border-white/10 bg-[#060B18] p-5 lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded bg-[#FF4D4F]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FF7875]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Common {activePersona.label} Impersonation Pattern</span>
                </span>
                <p className="mt-3 text-sm leading-relaxed text-white">
                  {activePersona.scenario}
                </p>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#FF9D66]">
                  Red Flags to Check
                </p>
                <ul className="mt-2 space-y-2 text-xs text-[#E6ECF8]">
                  {activePersona.redFlags.map((flag, idx) => (
                    <li key={idx}>• {flag}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#2E7BFF]/35 bg-[#111C33] p-5 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5496FF]">
                    <PhoneCall className="h-4 w-4" />
                    <span>Trusted Callback Rule</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white">
                    {activePersona.callbackRule}
                  </p>
                </div>

                <div className="mt-5 rounded-xl border border-[#FF7A2F]/35 bg-[#FF7A2F]/10 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#FF9D66]">
                    <AudioWaveform className="h-4 w-4" />
                    <span>AI Voice Cloning Warning</span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#E6ECF8]">
                    Scammers can clone a family member&apos;s voice from 5–15 seconds of Instagram, YouTube, or WhatsApp audio. Never trust voice familiarity alone when someone asks for money from an unfamiliar number.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Verification Checklist + Family Passphrase */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="cyber-surface rounded-2xl p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>5-Step Impersonation Verification Checklist</span>
              </h3>
              <p className="mt-1 text-xs text-[#9DB0CE]">
                Complete all checks before transferring any money or sharing details:
              </p>

              <div className="mt-4 space-y-2.5">
                {CHECKLIST_ITEMS.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                        checked
                          ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-white'
                          : 'border-white/10 bg-[#060B18] text-[#E6ECF8] hover:border-[#2E7BFF]/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCheck(item.id)}
                        className="mt-0.5 h-4 w-4 accent-[#2E7BFF]"
                      />
                      <span>{item.text}</span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-white/10 bg-[#111C33] px-4 py-3 text-xs">
                {checkedIds.length === CHECKLIST_ITEMS.length ? (
                  <span className="font-semibold text-[#4ADE80]">
                    Verification protocol complete ({checkedIds.length}/5). Proceed only if your trusted callback confirmed the request.
                  </span>
                ) : (
                  <span className="text-[#FF9D66]">
                    Completed {checkedIds.length} of 5 checks — pause all transfers until callback and passphrase verification succeed.
                  </span>
                )}
              </div>
            </section>

            <section className="cyber-surface flex flex-col justify-between rounded-2xl p-6">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
                  <KeyRound className="h-4 w-4 text-[#5496FF]" />
                  <span>Family Passphrase Protocol (Offline Only)</span>
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE]">
                  Choose a secret word or memory with your parents, siblings, and close friends in person. Never write it on public social profiles and never ask BEWARE AI to store your family&apos;s real secret phrase.
                </p>

                <div className="mt-4 rounded-xl border border-[#2E7BFF]/35 bg-[#060B18] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">
                    Example Randomized Passphrase
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono-tech text-base font-bold text-[#5496FF]">
                      {passphraseWord}
                    </code>
                    <button
                      type="button"
                      onClick={generateNewPhrase}
                      className="rounded-lg border border-white/15 bg-[#111C33] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:border-[#2E7BFF]"
                    >
                      Generate Another
                    </button>
                  </div>
                </div>

                <ul className="mt-4 space-y-2 text-xs text-[#E6ECF8]">
                  <li>• Pick a question only your real family knows (e.g. a childhood pet or old street name).</li>
                  <li>• If a caller makes excuses why they cannot answer (&quot;No time, send now!&quot;), hang up immediately.</li>
                  <li>• Set up a private family check-in circle in the <strong>Live FamilyShield Group</strong> tab above.</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={copyPassphraseGuide}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#2E7BFF]/45 bg-[#2E7BFF]/15 px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#5496FF] transition hover:bg-[#2E7BFF] hover:text-white"
              >
                {copiedPhrase ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedPhrase ? 'Passphrase Rule Copied' : 'Copy Family Rule Reminder'}</span>
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
