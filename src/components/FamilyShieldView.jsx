import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  AlertOctagon,
  PhoneCall,
  MapPin,
  MessageSquare,
  CheckCircle2,
  Copy,
  Check,
  UserPlus,
  Trash2,
  LogOut,
  Send,
  Sparkles,
  Loader2,
  Clock,
  Radio,
  Lock,
  Bell,
} from 'lucide-react';

const TOKEN_KEY = 'beware-ai-family-token-v1';
const LEGACY_TOKEN_KEY = 'pause-and-check-family-token-v1';

const CHECKIN_PROMPTS = [
  'Are you safe?',
  'Please confirm you received this alert.',
  'Are you still on the suspicious call?',
  'Have you contacted your bank?',
];

const CHECKIN_RESPONSES = ["I'm safe", 'I need help', 'Call me', 'Resolved'];

const FAMILY_AI_QUESTIONS = [
  'What should we do if Dad receives a digital arrest call?',
  'Is this bank message suspicious?',
  'How can we help a family member who is being scammed?',
  'What should we do after sending money to a scammer?',
  'How do we report cyber fraud in India?',
];

export default function FamilyShieldView({ onAuthChange }) {
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY) || ''
  );
  const [snapshot, setSnapshot] = useState(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Auth form
  const [authTab, setAuthTab] = useState('login'); // login | register
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    relationship: 'Parent',
    contact: '',
  });

  // Group setup
  const [groupName, setGroupName] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('invite') || '';
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Member');
  const [copiedCode, setCopiedCode] = useState(false);

  // SOS confirmation
  const [showSosConfirm, setShowSosConfirm] = useState(false);
  const [sosNote, setSosNote] = useState('');
  const [sosIncludeLoc, setSosIncludeLoc] = useState(false);

  // Location sharing
  const [locDuration, setLocDuration] = useState(15);
  const [locError, setLocError] = useState('');

  // Chat & Family AI
  const [chatText, setChatText] = useState('');
  const [familyAiQuestion, setFamilyAiQuestion] = useState('');
  const [familyAiAnswer, setFamilyAiAnswer] = useState('');
  const [askingFamilyAi, setAskingFamilyAi] = useState(false);

  const apiCall = useCallback(
    async (action, method = 'POST', body = null, authToken = token) => {
      const headers = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch(`/api/family?action=${encodeURIComponent(action)}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          setToken('');
          setSnapshot(null);
        }
        throw new Error(data?.error || 'Request failed.');
      }
      return data;
    },
    [token]
  );

  // Load initial state when token exists
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetch('/api/family?action=state', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => {
        if (!cancelled) {
          setSnapshot(data);
          onAuthChange?.({ token, ...data });
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken('');
          setSnapshot(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token, onAuthChange]);

  // Real-time SSE stream when user belongs to a family group
  useEffect(() => {
    if (!token || !snapshot?.group?.id) {
      return;
    }

    const es = new EventSource(
      `/api/family?action=stream&token=${encodeURIComponent(token)}`
    );
    es.onopen = () => setSseConnected(true);
    es.addEventListener('state_update', (event) => {
      try {
        const next = JSON.parse(event.data);
        setSnapshot(next);
        onAuthChange?.({ token, ...next });
      } catch {
        // Ignore parse error
      }
    });
    es.onerror = () => setSseConnected(false);

    return () => {
      es.close();
      setSseConnected(false);
    };
  }, [token, snapshot?.group?.id, onAuthChange]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await apiCall(authTab, 'POST', authForm, '');
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setSnapshot(data);
      onAuthChange?.(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAction = async (action, body) => {
    setError('');
    setBusy(true);
    try {
      const data = await apiCall(action, 'POST', body);
      setSnapshot(data);
      onAuthChange?.({ token, ...data });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmSos = async () => {
    setShowSosConfirm(false);
    if (!sosIncludeLoc || !navigator.geolocation) {
      await handleAction('trigger-sos', { note: sosNote });
      setSosNote('');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleAction('trigger-sos', {
          note: sosNote,
          location: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        });
        setSosNote('');
      },
      () => {
        handleAction('trigger-sos', { note: sosNote });
        setSosNote('');
      },
      { timeout: 5000 }
    );
  };

  const handleShareLocation = () => {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleAction('update-location', {
          enabled: true,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          precision: pos.coords.accuracy <= 100 ? 'GPS' : 'Approximate',
          durationMinutes: locDuration || null,
        });
      },
      (err) => {
        setLocError(
          err.code === 1
            ? 'Location permission was denied. Location sharing remains OFF.'
            : 'Could not retrieve your location.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleAskFamilyAi = async (q) => {
    const question = (q || familyAiQuestion).trim();
    if (!question) return;
    setAskingFamilyAi(true);
    try {
      const res = await apiCall('ask-family-ai', 'POST', { question });
      setFamilyAiAnswer(res.answer);
    } catch (err) {
      setFamilyAiAnswer(err.message);
    } finally {
      setAskingFamilyAi(false);
    }
  };

  // 1. Auth View
  if (!token || !snapshot) {
    return (
      <div className="page-enter mx-auto max-w-xl">
        <section className="cyber-surface rounded-2xl p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#19D3B4]">
                Connected Family Safety Network
              </span>
              <h2 className="text-xl font-extrabold text-white">
                FAMILYSHIELD — Protect Your Family Together
              </h2>
            </div>
          </div>

          <div className="mb-5 flex gap-2">
            {['login', 'register'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setAuthTab(tab);
                  setError('');
                }}
                className={`flex-1 rounded-xl py-2.5 text-xs font-bold capitalize transition ${
                  authTab === tab
                    ? 'bg-[#19D3B4] text-[#080F1C]'
                    : 'bg-[#080F1C] text-slate-300 hover:bg-white/10'
                }`}
              >
                {tab === 'login' ? 'Sign In' : 'Create Family Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authTab === 'register' && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Full Name (e.g. Rohan / Dad)"
                    className="rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={authForm.relationship}
                    onChange={(e) => setAuthForm({ ...authForm, relationship: e.target.value })}
                    placeholder="Relationship (e.g. Son, Mother)"
                    className="rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <input
                  type="tel"
                  value={authForm.contact}
                  onChange={(e) => setAuthForm({ ...authForm, contact: e.target.value })}
                  placeholder="Phone Number (optional, for quick emergency call)"
                  className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
                />
              </>
            )}

            <input
              type="email"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              placeholder="Email Address"
              className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="password"
              required
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              placeholder="Password (min 4 characters)"
              className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
            />

            {error && <p className="text-xs font-semibold text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#19D3B4] py-3 text-sm font-bold text-[#080F1C] transition hover:bg-[#2be4c5]"
            >
              {busy ? 'Please wait...' : authTab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
            <Lock className="h-3.5 w-3.5 text-[#19D3B4]" />
            <span>
              Private family groups synchronize in real time across separate accounts and devices via authenticated SSE.
            </span>
          </p>
        </section>
      </div>
    );
  }

  const { user, group, pendingInvites = [] } = snapshot;

  // 2. Group Setup View (No Group Yet)
  if (!group) {
    return (
      <div className="page-enter space-y-6">
        <section className="cyber-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
          <div>
            <p className="text-xs text-slate-400">Signed in as</p>
            <h2 className="text-lg font-bold text-white">
              {user.name} ({user.email})
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(TOKEN_KEY);
                setToken('');
                setSnapshot(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080F1C] px-3 py-2 text-xs font-semibold text-slate-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={() => handleAction('delete-account', {})}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Account</span>
            </button>
          </div>
        </section>

        {pendingInvites.length > 0 && (
          <section className="cyber-surface rounded-2xl border border-[#19D3B4]/40 p-5">
            <h3 className="mb-3 text-sm font-bold text-[#19D3B4]">
              Pending Family Invitations
            </h3>
            <div className="space-y-2.5">
              {pendingInvites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080F1C] p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{inv.groupName}</p>
                    <p className="text-xs text-slate-400">
                      Invited by {inv.invitedBy} as {inv.role}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAction('respond-invite', { inviteId: inv.id, accept: true })}
                      className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction('respond-invite', { inviteId: inv.id, accept: false })}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="cyber-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white">Create a Family Group</h3>
            <p className="mt-1 text-xs text-slate-400">
              Start a private family group and invite your parents, children, or trusted relatives.
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Family Group Name (e.g. Sharma Family)"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction('create-group', { groupName })}
                className="w-full rounded-xl bg-[#19D3B4] py-2.5 text-xs font-bold text-[#080F1C]"
              >
                Create Family Group
              </button>
            </div>
          </section>

          <section className="cyber-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white">Join with Invitation Code</h3>
            <p className="mt-1 text-xs text-slate-400">
              Enter the unique code shared by your family Admin (e.g. FAM-9A2B1C).
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value)}
                placeholder="FAM-XXXXXX"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 font-mono text-sm uppercase text-white"
              />
              <button
                type="button"
                disabled={busy || !inviteCodeInput.trim()}
                onClick={() => handleAction('join-code', { inviteCode: inviteCodeInput })}
                className="w-full rounded-xl border border-[#19D3B4]/40 bg-[#19D3B4]/15 py-2.5 text-xs font-bold text-[#19D3B4]"
              >
                Join Family Group
              </button>
            </div>
          </section>
        </div>

        {error && <p className="text-xs font-semibold text-rose-400">{error}</p>}
      </div>
    );
  }

  // 3. Connected FamilyShield Dashboard
  const onlineCount = group.members.filter((m) => m.isOnline).length;
  const pendingSos = group.sosAlerts.filter((s) => s.status !== 'Emergency resolved');
  const unresolvedAlerts = group.scamAlerts.filter((a) => !a.resolved);
  const myLocation = group.locations.find((l) => l.userId === user.id);

  return (
    <div className="page-enter space-y-6">
      {/* Top Group Bar + SOS Button */}
      <section className="cyber-surface rounded-2xl p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  sseConnected
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                <Radio className="h-3 w-3" />
                <span>{sseConnected ? 'Real-Time Sync Active' : 'Syncing...'}</span>
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs font-bold text-[#19D3B4]">
                Code: {group.inviteCode}
              </span>
              <button
                type="button"
                onClick={() => {
                  const link = `${window.location.origin}/?invite=${group.inviteCode}`;
                  navigator.clipboard.writeText(link).catch(() => {});
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#080F1C] px-2 py-0.5 text-[11px] text-slate-300 hover:text-white"
              >
                {copiedCode ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedCode ? 'Invite Link Copied' : 'Copy Invite Link'}</span>
              </button>
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold text-white">
              {group.name} — FamilyShield
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowSosConfirm(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-extrabold text-white shadow-[0_0_24px_rgba(244,63,94,0.4)] transition hover:bg-rose-400"
            >
              <AlertOctagon className="h-5 w-5" />
              <span>EMERGENCY SOS</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction('leave-group', {})}
              className="rounded-xl border border-white/15 bg-[#080F1C] px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              Leave Group
            </button>

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(TOKEN_KEY);
                setToken('');
                setSnapshot(null);
              }}
              className="rounded-xl border border-white/15 bg-[#080F1C] px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>

      {/* Family KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="cyber-surface rounded-2xl p-4">
          <p className="text-xs text-slate-400">Family Members</p>
          <p className="mt-1 text-2xl font-extrabold text-white">
            {group.members.length}{' '}
            <span className="text-xs font-medium text-emerald-400">({onlineCount} active)</span>
          </p>
        </div>
        <div className="cyber-surface rounded-2xl p-4">
          <p className="text-xs text-slate-400">Pending SOS</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-300">{pendingSos.length}</p>
        </div>
        <div className="cyber-surface rounded-2xl p-4">
          <p className="text-xs text-slate-400">Unresolved Scam Alerts</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-300">{unresolvedAlerts.length}</p>
        </div>
        <div className="cyber-surface rounded-2xl p-4">
          <p className="text-xs text-slate-400">Check-In Requests</p>
          <p className="mt-1 text-2xl font-extrabold text-[#19D3B4]">{group.checkIns.length}</p>
        </div>
      </div>

      {/* Active SOS Alerts Banner */}
      {group.sosAlerts.length > 0 && (
        <section className="cyber-surface rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-rose-300">
            <AlertOctagon className="h-4 w-4" />
            <span>Emergency SOS Alerts</span>
          </h3>
          <div className="space-y-3">
            {group.sosAlerts.slice(0, 3).map((sos) => (
              <div
                key={sos.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-rose-500/30 bg-[#080F1C] p-4 lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {sos.status}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {sos.triggeredBy} ({sos.relationship})
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(sos.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{sos.note}</p>
                  {sos.responders?.length > 0 && (
                    <p className="mt-1 text-xs text-emerald-300">
                      Responding: {sos.responders.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAction('ack-sos', { sosId: sos.id, status: 'Someone is responding' })}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    I&apos;m Responding
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('ack-sos', { sosId: sos.id, status: 'Member confirmed safe' })}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    Confirm Safe
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('ack-sos', { sosId: sos.id, status: 'Emergency resolved' })}
                    className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Family Members + AI Scam Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Members & Admin Invite */}
        <section className="cyber-surface rounded-2xl p-5 lg:col-span-5">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
            Family Members
          </h3>
          <div className="space-y-2.5">
            {group.members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080F1C] p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#19D3B4]/15 text-xs font-bold text-[#19D3B4]">
                    {m.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{m.name}</span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          m.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {m.relationship} • {m.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {m.contact && (
                    <a
                      href={`tel:${m.contact}`}
                      className="rounded-lg bg-emerald-500/15 p-2 text-emerald-300 hover:bg-emerald-500/25"
                      title={`Call ${m.name}`}
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {user.role === 'Admin' && m.id !== user.id && (
                    <button
                      type="button"
                      onClick={() => handleAction('remove-member', { targetUserId: m.id })}
                      aria-label={`Remove ${m.name}`}
                      className="rounded-lg bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {user.role === 'Admin' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!inviteEmail.trim()) return;
                handleAction('send-invite', { targetEmail: inviteEmail, role: inviteRole });
                setInviteEmail('');
              }}
              className="mt-4 space-y-2 border-t border-white/10 pt-4"
            >
              <p className="text-xs font-semibold text-slate-300">Invite by Email</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="family@example.com"
                  className="flex-1 rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#080F1C] px-2 py-2 text-xs text-white"
                >
                  <option value="Member">Member</option>
                  <option value="Emergency Contact">Emergency Contact</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#19D3B4] px-3 py-2 text-xs font-bold text-[#080F1C]"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Shared Scam Alerts & Check-Ins */}
        <section className="cyber-surface space-y-5 rounded-2xl p-5 lg:col-span-7">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
              <Bell className="h-4 w-4 text-amber-400" />
              <span>Shared AI Scam Alerts</span>
            </h3>
            {group.scamAlerts.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#080F1C] p-3 text-xs text-slate-400">
                No scam alerts shared yet. When a member checks a scam and consents to share, it appears here in real time.
              </p>
            ) : (
              <div className="space-y-2.5">
                {group.scamAlerts.slice(0, 4).map((al) => (
                  <div
                    key={al.id}
                    className="rounded-xl border border-white/10 bg-[#080F1C] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        {al.riskLevel} ({al.riskScore}/100) • {al.scamType}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Reported by {al.reportedBy}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-white">
                      {al.verdictHeadline}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-emerald-300">
                        {al.acknowledgedBy.length > 0
                          ? `Acknowledged by: ${al.acknowledgedBy.join(', ')}`
                          : 'Waiting for acknowledgement'}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAction('ack-alert', { alertId: al.id })}
                          className="rounded-lg bg-[#19D3B4] px-2.5 py-1 text-[11px] font-bold text-[#080F1C]"
                        >
                          Acknowledge
                        </button>
                        {!al.resolved && (
                          <button
                            type="button"
                            onClick={() => handleAction('ack-alert', { alertId: al.id, resolve: true })}
                            className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Safety Check-In */}
          <div className="border-t border-white/10 pt-4">
            <h3 className="mb-2.5 text-sm font-bold uppercase tracking-wider text-[#19D3B4]">
              Family Safety Check-In
            </h3>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {CHECKIN_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleAction('send-checkin', { prompt: p })}
                  className="rounded-lg border border-white/10 bg-[#080F1C] px-2.5 py-1.5 text-xs text-slate-200 hover:border-[#19D3B4]/40"
                >
                  {p}
                </button>
              ))}
            </div>

            {group.checkIns.slice(0, 2).map((chk) => (
              <div
                key={chk.id}
                className="mb-2 rounded-xl border border-white/10 bg-[#080F1C] p-3"
              >
                <p className="text-xs font-bold text-white">
                  {chk.requestedBy}: &ldquo;{chk.prompt}&rdquo;
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CHECKIN_RESPONSES.map((resp) => (
                    <button
                      key={resp}
                      type="button"
                      onClick={() => handleAction('respond-checkin', { checkinId: chk.id, response: resp })}
                      className="rounded-md border border-[#19D3B4]/30 bg-[#19D3B4]/10 px-2.5 py-1 text-[11px] font-semibold text-[#19D3B4]"
                    >
                      {resp}
                    </button>
                  ))}
                </div>
                {chk.responses?.length > 0 && (
                  <p className="mt-2 text-[11px] text-emerald-300">
                    {chk.responses.map((r) => `${r.name}: ${r.response}`).join(' • ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Location Sharing + Private Family Chat */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Optional Location Sharing */}
        <section className="cyber-surface rounded-2xl p-5 lg:col-span-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#19D3B4]">
            <MapPin className="h-4 w-4" />
            <span>Optional Location Sharing</span>
          </h3>
          <p className="mb-3 text-xs text-slate-400">
            Off by default. Share only with explicit permission and revoke anytime.
          </p>

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <select
              value={locDuration}
              onChange={(e) => setLocDuration(Number(e.target.value))}
              className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
            >
              <option value={15}>15 minutes</option>
              <option value={60}>1 hour</option>
              <option value={0}>Until manually stopped</option>
            </select>

            {myLocation ? (
              <button
                type="button"
                onClick={() => handleAction('update-location', { enabled: false })}
                className="rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-bold text-white"
              >
                Revoke Location
              </button>
            ) : (
              <button
                type="button"
                onClick={handleShareLocation}
                className="rounded-xl bg-[#19D3B4] px-3.5 py-2 text-xs font-bold text-[#080F1C]"
              >
                Share My Location
              </button>
            )}
          </div>

          {locError && <p className="mb-2 text-xs text-rose-400">{locError}</p>}

          {group.locations.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-[#080F1C] p-3 text-xs text-slate-400">
              No family members are currently sharing their location.
            </p>
          ) : (
            <div className="space-y-2.5">
              {group.locations.map((loc) => (
                <div
                  key={loc.userId}
                  className="rounded-xl border border-white/10 bg-[#080F1C] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-white">{loc.name}</strong>
                    <span className="rounded bg-[#19D3B4]/15 px-2 py-0.5 text-[10px] font-bold text-[#19D3B4]">
                      {loc.precision}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-400">
                    Updated: {new Date(loc.updatedAt).toLocaleTimeString()}
                  </p>
                  <iframe
                    title={`${loc.name} shared location`}
                    className="mt-2 h-36 w-full rounded-lg border-0"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${loc.longitude - 0.03}%2C${loc.latitude - 0.03}%2C${loc.longitude + 0.03}%2C${loc.latitude + 0.03}&layer=mapnik&marker=${loc.latitude}%2C${loc.longitude}`}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Private Family Chat */}
        <section className="cyber-surface flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
              <MessageSquare className="h-4 w-4 text-[#19D3B4]" />
              <span>Private Family Chat</span>
            </h3>
            <div className="h-56 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-[#080F1C] p-3.5">
              {group.chatMessages.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Private chat is only visible to members of {group.name}.
                </p>
              ) : (
                group.chatMessages.map((msg) => (
                  <div key={msg.id} className="rounded-xl bg-[#101B2C] p-2.5 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <strong className="text-[#19D3B4]">{msg.senderName}</strong>
                      <span className="text-slate-500">
                        {new Date(msg.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-200">{msg.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatText.trim()) return;
              handleAction('send-chat', { text: chatText });
              setChatText('');
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Message your family privately..."
              className="flex-1 rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[#19D3B4] px-4 py-2 text-xs font-bold text-[#080F1C]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </form>
        </section>
      </div>

      {/* Shared Activity Timeline + FAMILY AI Assistant */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="cyber-surface rounded-2xl p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
            <Clock className="h-4 w-4 text-[#19D3B4]" />
            <span>Shared Family Activity Timeline</span>
          </h3>
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {group.timeline.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#080F1C] p-2.5 text-xs"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#19D3B4]" />
                <div>
                  <span className="font-semibold text-slate-400">
                    {new Date(item.at).toLocaleTimeString()} —{' '}
                  </span>
                  <span className="text-slate-200">{item.text}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="cyber-surface rounded-2xl p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#19D3B4]">
            <Sparkles className="h-4 w-4" />
            <span>FAMILY AI Assistant</span>
          </h3>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {FAMILY_AI_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAskFamilyAi(q)}
                className="rounded-lg border border-white/10 bg-[#080F1C] px-2.5 py-1.5 text-left text-xs text-slate-200 hover:border-[#19D3B4]/40"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskFamilyAi(familyAiQuestion);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={familyAiQuestion}
              onChange={(e) => setFamilyAiQuestion(e.target.value)}
              placeholder="Ask FAMILY AI about Indian scam safety..."
              className="flex-1 rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              disabled={askingFamilyAi || !familyAiQuestion.trim()}
              className="rounded-xl bg-[#19D3B4] px-3.5 py-2 text-xs font-bold text-[#080F1C]"
            >
              {askingFamilyAi ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ask'}
            </button>
          </form>

          {familyAiAnswer && (
            <div className="mt-3 whitespace-pre-wrap rounded-xl border border-white/10 bg-[#080F1C] p-3 text-xs leading-relaxed text-slate-200">
              {familyAiAnswer}
            </div>
          )}
        </section>
      </div>

      {/* SOS Confirmation Dialog */}
      {showSosConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="cyber-surface w-full max-w-md rounded-2xl border border-rose-500/40 p-6">
            <h3 className="text-lg font-extrabold text-white">
              Confirm Emergency SOS Alert?
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              This will immediately notify all connected members of <strong>{group.name}</strong>.
            </p>
            <textarea
              rows={2}
              value={sosNote}
              onChange={(e) => setSosNote(e.target.value)}
              placeholder="Optional note (e.g. Someone is pressuring me on a call)..."
              className="mt-3 w-full rounded-xl border border-white/10 bg-[#080F1C] p-2.5 text-xs text-white"
            />
            <label className="mt-3 flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={sosIncludeLoc}
                onChange={(e) => setSosIncludeLoc(e.target.checked)}
                className="accent-rose-500"
              />
              <span>Optionally share my current location with this SOS</span>
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSosConfirm(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSos}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white"
              >
                Send Emergency SOS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
