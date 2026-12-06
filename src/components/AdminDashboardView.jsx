import { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  LogOut,
  ShieldAlert,
  Bell,
  BookOpen,
  MessageSquare,
  BarChart3,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

const ADMIN_TOKEN_KEY = 'beware-ai-admin-token-v1';

export default function AdminDashboardView() {
  const [token, setToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const [dashboard, setDashboard] = useState(null);
  const [activeTab, setActiveTab] = useState('reports');

  // New alert form
  const [alertTitle, setAlertTitle] = useState('');
  const [alertCategory, setAlertCategory] = useState('UPI & QR Scams');
  const [alertSeverity, setAlertSeverity] = useState('HIGH');
  const [alertSummary, setAlertSummary] = useState('');

  // New awareness guide form
  const [guideTitle, setGuideTitle] = useState('');
  const [guideRisk, setGuideRisk] = useState('HIGH');
  const [guideSummary, setGuideSummary] = useState('');
  const [guideRedFlags, setGuideRedFlags] = useState('');
  const [guidePrevention, setGuidePrevention] = useState('');

  const fetchDashboard = useCallback(async (tok) => {
    if (!tok) return;
    try {
      const res = await fetch('/api/admin?action=dashboard', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken('');
        setDashboard(null);
        return;
      }
      if (res.ok) {
        setDashboard(await res.json());
      }
    } catch {
      // Ignore fetch failure
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetch('/api/admin?action=dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          sessionStorage.removeItem(ADMIN_TOKEN_KEY);
          setToken('');
          setDashboard(null);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setDashboard(data);
        }
      })
      .catch(() => {
        // Ignore fetch failure
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setBusy(true);
    try {
      const res = await fetch('/api/admin?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        setToken(data.token);
        setPassword('');
      }
    } catch {
      setAuthError('Could not connect to admin authentication API.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setDashboard(null);
  };

  const callAdminAction = async (action, payload) => {
    const res = await fetch(`/api/admin?action=${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchDashboard(token);
    }
  };

  if (!token || !dashboard) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0B1325] p-6 shadow-2xl">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#5496FF]">
          <Lock className="h-4 w-4" />
          <span>RESTRICTED ADMINISTRATOR ACCESS</span>
        </div>
        <h2 className="mt-2 font-display text-2xl font-semibold text-white">
          BEWARE AI Operations Console
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0CE]">
          Sign in with your server-configured administrator credentials (`ADMIN_USERNAME` and `ADMIN_PASSWORD`). Administrative tools are hidden from standard users.
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-3">
          <div>
            <label htmlFor="admin-user" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9DB0CE]">
              Username
            </label>
            <input
              id="admin-user"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full rounded-xl border border-white/15 bg-[#060B18] px-3.5 py-2.5 text-sm text-white focus:border-[#2E7BFF] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="admin-pass" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9DB0CE]">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Configured ADMIN_PASSWORD"
              className="w-full rounded-xl border border-white/15 bg-[#060B18] px-3.5 py-2.5 text-sm text-white focus:border-[#2E7BFF] focus:outline-none"
            />
          </div>

          {authError && (
            <p role="alert" className="rounded-lg border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 px-3 py-2 text-xs text-[#FF7875]">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E7BFF] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#5496FF] disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            <span>Sign In to Admin Console</span>
          </button>
        </form>
      </section>
    );
  }

  const stats = dashboard.analytics || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2E7BFF]/35 bg-[#0B1325] px-5 py-4">
        <div>
          <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
            AUTHENTICATED SESSION // {dashboard.admin}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-white">
            BEWARE AI Moderation &amp; Intelligence Console
          </h2>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111C33] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#E6ECF8] hover:border-[#FF4D4F] hover:text-[#FF7875]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'UPI Checks', value: stats.upiChecks || 0 },
          { label: 'Bank Checks', value: stats.bankChecks || 0 },
          { label: 'Phone Checks', value: stats.phoneChecks || 0 },
          { label: 'URL Checks', value: stats.urlChecks || 0 },
          { label: 'Message Checks', value: stats.messageChecks || 0 },
        ].map((item) => (
          <div key={item.label} className="cyber-surface rounded-xl p-4">
            <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#9DB0CE]">
              <span>{item.label}</span>
              <BarChart3 className="h-3.5 w-3.5 text-[#5496FF]" />
            </p>
            <p className="mt-2 text-2xl font-extrabold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'reports', label: `Scam Reports (${dashboard.reports?.length || 0})`, Icon: ShieldAlert },
          { id: 'alerts', label: `Scam Alerts (${dashboard.alerts?.length || 0})`, Icon: Bell },
          { id: 'guides', label: `Awareness Library (${dashboard.awarenessGuides?.length || 0})`, Icon: BookOpen },
          { id: 'feedback', label: `User Feedback (${dashboard.feedback?.length || 0})`, Icon: MessageSquare },
        ].map((t) => {
          const TabIcon = t.Icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                activeTab === t.id
                  ? 'bg-[#2E7BFF] text-white'
                  : 'border border-white/15 bg-[#111C33] text-[#9DB0CE] hover:text-white'
              }`}
            >
              <TabIcon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Reports Moderation */}
      {activeTab === 'reports' && (
        <section className="cyber-surface space-y-3 rounded-2xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Submitted Suspect Identifier Reports
          </h3>
          {dashboard.reports?.length === 0 ? (
            <p className="text-xs text-[#9DB0CE]">No user reports submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {dashboard.reports.map((r) => (
                <div key={r.id} className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#060B18] p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono-tech text-xs font-bold text-white">
                      [{r.identifierType.toUpperCase()}] {r.displayIdentifier}
                    </p>
                    <p className="mt-1 text-xs text-[#E6ECF8]">{r.summary}</p>
                    <p className="mt-1 text-[10px] text-[#9DB0CE]">
                      Status: <strong className="text-[#5496FF]">{r.status}</strong> • Category: {r.category}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => callAdminAction('moderate-report', { reportId: r.id, status: 'CONFIRMED_SCAM' })}
                      className="rounded-lg border border-[#FF4D4F]/40 bg-[#FF4D4F]/15 px-3 py-1.5 text-[11px] font-bold text-[#FF7875]"
                    >
                      Mark Confirmed
                    </button>
                    <button
                      type="button"
                      onClick={() => callAdminAction('moderate-report', { reportId: r.id, status: 'DISMISSED' })}
                      className="rounded-lg border border-white/15 bg-[#111C33] px-3 py-1.5 text-[11px] font-semibold text-[#9DB0CE]"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Alerts Management */}
      {activeTab === 'alerts' && (
        <section className="cyber-surface space-y-5 rounded-2xl p-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await callAdminAction('save-alert', {
                title: alertTitle,
                category: alertCategory,
                severity: alertSeverity,
                summary: alertSummary,
              });
              setAlertTitle('');
              setAlertSummary('');
            }}
            className="space-y-3 rounded-xl border border-white/10 bg-[#060B18] p-4"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Publish New Scam Alert
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                placeholder="Alert headline"
                required
                className="rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white sm:col-span-2"
              />
              <select
                value={alertSeverity}
                onChange={(e) => setAlertSeverity(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
              >
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
            <input
              type="text"
              value={alertCategory}
              onChange={(e) => setAlertCategory(e.target.value)}
              placeholder="Category"
              className="w-full rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={alertSummary}
              onChange={(e) => setAlertSummary(e.target.value)}
              placeholder="Alert details and prevention guidance..."
              required
              className="w-full rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2E7BFF] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
            >
              Publish Alert
            </button>
          </form>

          <div className="space-y-2.5">
            {dashboard.alerts?.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060B18] p-4">
                <div>
                  <p className="text-xs font-bold text-white">[{a.severity}] {a.title}</p>
                  <p className="mt-1 text-xs text-[#9DB0CE]">{a.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => callAdminAction('toggle-alert', { alertId: a.id })}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                    a.active ? 'bg-[#22C55E]/15 text-[#4ADE80]' : 'bg-white/10 text-[#9DB0CE]'
                  }`}
                >
                  {a.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Educational Content Management */}
      {activeTab === 'guides' && (
        <section className="cyber-surface space-y-5 rounded-2xl p-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await callAdminAction('save-guide', {
                title: guideTitle,
                riskTag: guideRisk,
                summary: guideSummary,
                redFlags: guideRedFlags.split('\n').filter(Boolean),
                prevention: guidePrevention.split('\n').filter(Boolean),
              });
              setGuideTitle('');
              setGuideSummary('');
              setGuideRedFlags('');
              setGuidePrevention('');
            }}
            className="space-y-3 rounded-xl border border-white/10 bg-[#060B18] p-4"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Add / Update Educational Guide
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={guideTitle}
                onChange={(e) => setGuideTitle(e.target.value)}
                placeholder="Guide title"
                required
                className="rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white sm:col-span-2"
              />
              <select
                value={guideRisk}
                onChange={(e) => setGuideRisk(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
              >
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={guideSummary}
              onChange={(e) => setGuideSummary(e.target.value)}
              placeholder="Plain-English overview..."
              required
              className="w-full rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                value={guideRedFlags}
                onChange={(e) => setGuideRedFlags(e.target.value)}
                placeholder="Red flags (one per line)"
                className="rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={guidePrevention}
                onChange={(e) => setGuidePrevention(e.target.value)}
                placeholder="Prevention tips (one per line)"
                className="rounded-lg border border-white/15 bg-[#0B1325] px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#2E7BFF] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
            >
              Save Educational Guide
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dashboard.awarenessGuides?.map((g) => (
              <div key={g.id} className="rounded-xl border border-white/10 bg-[#060B18] p-4 text-xs">
                <p className="font-bold text-white">{g.title}</p>
                <p className="mt-1 text-[#9DB0CE]">{g.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* User Feedback */}
      {activeTab === 'feedback' && (
        <section className="cyber-surface space-y-3 rounded-2xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            User Contact &amp; Feedback Submissions
          </h3>
          {dashboard.feedback?.length === 0 ? (
            <p className="text-xs text-[#9DB0CE]">No feedback messages submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {dashboard.feedback.map((f) => (
                <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060B18] p-4">
                  <div>
                    <p className="text-xs font-bold text-white">
                      {f.name} — <span className="text-[#5496FF]">{f.topic}</span>
                    </p>
                    <p className="mt-1 text-xs text-[#E6ECF8]">{f.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => callAdminAction('resolve-feedback', { feedbackId: f.id })}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                      f.status === 'REVIEWED'
                        ? 'bg-[#22C55E]/15 text-[#4ADE80]'
                        : 'border border-white/15 bg-[#111C33] text-white'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{f.status}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
