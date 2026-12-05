import { useState, useRef } from 'react';
import {
  Lock,
  FileSearch,
  MapPin,
  Clock,
  Download,
  Trash2,
  Send,
  Loader2,
  AlertTriangle,
  ExternalLink,
  Upload,
  LogOut,
  ClipboardList,
  Cpu,
  WifiOff,
} from 'lucide-react';
import {
  computeSha256FromBuffer,
  computeSha256FromText,
  extractJpegExifMetadata,
  validateCoordinates,
  correlateEvidence,
  buildOfflineForensicSummary,
} from '../utils/forensicsUtils.js';

const INVESTIGATOR_QUESTIONS = [
  'What location information is available in this evidence?',
  'Which evidence supports this location estimate?',
  'What information is missing?',
  'Are there inconsistencies in the timestamps?',
  'Summarize the digital evidence.',
  'What further lawful evidence could be requested?',
];

const LOCATION_BADGE_STYLES = {
  'VERIFIED COORDINATE': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'APPROXIMATE REGION': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'CONFLICTING EVIDENCE': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  UNVERIFIED: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
};

export default function CyberTraceView({ model = 'gemini-2.5-flash' }) {
  // Authorization & RBAC Gate
  const [authSession, setAuthSession] = useState(null);
  const [authForm, setAuthForm] = useState({
    investigatorId: '',
    role: 'Authorized Investigator',
    authRef: '',
    attested: false,
  });
  const [authError, setAuthError] = useState('');

  // Case Metadata
  const [caseMeta, setCaseMeta] = useState({
    caseId: `CT-${new Date().getFullYear()}-001`,
    category: 'Financial Fraud / UPI',
    incidentTime: new Date().toISOString().slice(0, 16),
  });

  // Evidence & Location State
  const [evidence, setEvidence] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedLocId, setSelectedLocId] = useState(null);
  const [auditLog, setAuditLog] = useState([]);

  // Evidence Inputs
  const [evTab, setEvTab] = useState('ip'); // ip | coords | image | text
  const [ipInput, setIpInput] = useState('');
  const [ipTimestamp, setIpTimestamp] = useState('');
  const [ipSource, setIpSource] = useState('Email header / server log');
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [coordTimestamp, setCoordTimestamp] = useState('');
  const [coordSource, setCoordSource] = useState('Voluntarily submitted by victim');
  const [textType, setTextType] = useState('Email Header');
  const [textContent, setTextContent] = useState('');
  const [textTimestamp, setTextTimestamp] = useState('');
  const [imgTimestamp, setImgTimestamp] = useState('');
  const [inputError, setInputError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  // Gemini Investigation Assistant
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [isAskingAi, setIsAskingAi] = useState(false);

  const fileInputRef = useRef(null);

  const addAudit = (action, detail) => {
    setAuditLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        at: new Date().toISOString(),
        actor: authSession?.investigatorId || authForm.investigatorId,
        role: authSession?.role || authForm.role,
        action,
        detail,
      },
      ...prev.slice(0, 29),
    ]);
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    if (!authForm.investigatorId.trim() || !authForm.authRef.trim()) {
      setAuthError('Investigator ID and Lawful Authorization Reference are required.');
      return;
    }
    if (!authForm.attested) {
      setAuthError('You must confirm lawful authorization before accessing investigation tools.');
      return;
    }
    setAuthError('');
    setAuthSession({ ...authForm, signedInAt: new Date().toISOString() });
    addAudit('AUTH_SIGN_IN', `Signed in with ref ${authForm.authRef}`);
  };

  const isReadOnly = authSession?.role === 'Read-Only Reviewer';
  const nextEvidenceId = () => `EV-${String(evidence.length + 1).padStart(3, '0')}`;

  const correlation = correlateEvidence(evidence, locations);
  const effectiveLocations = locations.map((loc) =>
    correlation.hasConflict && typeof loc.latitude === 'number'
      ? { ...loc, displayStatus: 'CONFLICTING EVIDENCE' }
      : { ...loc, displayStatus: loc.status }
  );

  const activeMapLocation =
    effectiveLocations.find((l) => l.id === selectedLocId && typeof l.latitude === 'number') ||
    effectiveLocations.find((l) => typeof l.latitude === 'number') ||
    null;

  const handleAddIp = async (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    setInputError('');
    const ip = ipInput.trim();
    if (!ip) {
      setInputError('Please enter an IPv4 or IPv6 address.');
      return;
    }
    setIsBusy(true);
    try {
      const evId = nextEvidenceId();
      const sha256 = await computeSha256FromText(`IP:${ip}|${ipSource}|${ipTimestamp}`);
      const res = await fetch('/api/ip-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setInputError(data?.error || 'Invalid IP address.');
        setIsBusy(false);
        return;
      }

      setEvidence((prev) => [
        ...prev,
        {
          id: evId,
          type: 'IP Address',
          source: ipSource,
          incidentTimestamp: ipTimestamp || null,
          uploadedAt: new Date().toISOString(),
          sha256,
          summary: `${ip} (${data.classification?.scope}) — ${data.locationText}`,
        },
      ]);

      const locId = `LOC-${Date.now()}`;
      setLocations((prev) => [
        ...prev,
        {
          id: locId,
          evidenceId: evId,
          status: data.status,
          locationText: data.locationText,
          precision: data.precision,
          confidence: data.confidence || 'None',
          provider: data.provider,
          timestamp: data.lookupTimestamp,
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          limitations: data.limitations,
        },
      ]);
      setSelectedLocId(locId);
      addAudit('IP_LOOKUP', `${evId}: ${ip} => ${data.status}`);
      setIpInput('');
    } catch {
      setInputError('Network error during IP lookup.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddCoordinates = async (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    setInputError('');
    const checked = validateCoordinates(latInput, lngInput);
    if (!checked.valid) {
      setInputError(checked.error);
      return;
    }

    const evId = nextEvidenceId();
    const sha256 = await computeSha256FromText(
      `COORD:${checked.latitude},${checked.longitude}|${coordSource}`
    );

    setEvidence((prev) => [
      ...prev,
      {
        id: evId,
        type: 'Submitted Coordinates',
        source: coordSource,
        incidentTimestamp: coordTimestamp || null,
        uploadedAt: new Date().toISOString(),
        sha256,
        summary: `Lat ${checked.latitude}, Lng ${checked.longitude}`,
      },
    ]);

    const locId = `LOC-${Date.now()}`;
    setLocations((prev) => [
      ...prev,
      {
        id: locId,
        evidenceId: evId,
        status: 'VERIFIED COORDINATE',
        locationText: `${checked.latitude}, ${checked.longitude}`,
        precision: 'Exact Submitted Coordinate',
        confidence: 'High (Directly Submitted)',
        provider: 'User-Submitted Evidence',
        timestamp: coordTimestamp || new Date().toISOString(),
        latitude: checked.latitude,
        longitude: checked.longitude,
        limitations: 'Verified against coordinate bounds; depends on accuracy of submitted source.',
      },
    ]);
    setSelectedLocId(locId);
    addAudit('ADD_COORDINATES', `${evId}: ${checked.latitude}, ${checked.longitude}`);
    setLatInput('');
    setLngInput('');
  };

  const handleImageUpload = async (file) => {
    if (isReadOnly || !file) return;
    setInputError('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setInputError('Unsupported image format. Use PNG, JPG, or WEBP.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setInputError('Image exceeds 8 MB limit.');
      return;
    }

    setIsBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const sha256 = await computeSha256FromBuffer(buffer);
      const exif = extractJpegExifMetadata(buffer);
      const evId = nextEvidenceId();

      setEvidence((prev) => [
        ...prev,
        {
          id: evId,
          type: 'Image / Screenshot',
          source: `Uploaded file: ${file.name} (${Math.round(file.size / 1024)} KB)`,
          incidentTimestamp: imgTimestamp || exif.metadataTimestamp || null,
          uploadedAt: new Date().toISOString(),
          sha256,
          summary: `${file.name} — ${exif.note}`,
        },
      ]);

      const locId = `LOC-${Date.now()}`;
      if (exif.hasGps) {
        setLocations((prev) => [
          ...prev,
          {
            id: locId,
            evidenceId: evId,
            status: 'VERIFIED COORDINATE',
            locationText: `${exif.latitude}, ${exif.longitude} (EXIF GPS)`,
            precision: 'EXIF GPS Coordinate',
            confidence: 'Medium-High (EXIF Metadata)',
            provider: 'Local EXIF Parser',
            timestamp: exif.metadataTimestamp || new Date().toISOString(),
            latitude: exif.latitude,
            longitude: exif.longitude,
            limitations: 'EXIF metadata can be stripped or modified prior to upload.',
          },
        ]);
        setSelectedLocId(locId);
      } else {
        setLocations((prev) => [
          ...prev,
          {
            id: locId,
            evidenceId: evId,
            status: 'UNVERIFIED',
            locationText: 'No GPS coordinates in image metadata',
            precision: 'None',
            confidence: 'None',
            provider: 'Local EXIF Parser',
            timestamp: exif.metadataTimestamp || new Date().toISOString(),
            latitude: null,
            longitude: null,
            limitations: exif.note,
          },
        ]);
      }

      addAudit('UPLOAD_IMAGE', `${evId}: ${file.name} (SHA-256 ${sha256.slice(0, 10)}...)`);
    } catch {
      setInputError('Failed to process image metadata.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddTextEvidence = async (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    setInputError('');
    if (!textContent.trim()) {
      setInputError('Please enter evidence text or header details.');
      return;
    }
    const evId = nextEvidenceId();
    const sha256 = await computeSha256FromText(textContent);
    setEvidence((prev) => [
      ...prev,
      {
        id: evId,
        type: textType,
        source: 'Investigator Submission',
        incidentTimestamp: textTimestamp || null,
        uploadedAt: new Date().toISOString(),
        sha256,
        summary: textContent.trim().slice(0, 220),
      },
    ]);
    addAudit('ADD_TEXT_EVIDENCE', `${evId}: ${textType}`);
    setTextContent('');
  };

  const handleDeleteEvidence = (evId) => {
    if (isReadOnly) return;
    setEvidence((prev) => prev.filter((e) => e.id !== evId));
    setLocations((prev) => prev.filter((l) => l.evidenceId !== evId));
    addAudit('DELETE_EVIDENCE', `Removed ${evId}`);
  };

  const handleAskAssistant = async (questionText) => {
    const q = (questionText || aiQuestion).trim();
    if (!q) return;
    setIsAskingAi(true);

    const caseContext = {
      caseId: caseMeta.caseId,
      category: caseMeta.category,
      evidence,
      locations: effectiveLocations,
      timelineNotes: correlation.timelineNotes,
    };

    try {
      const res = await fetch('/api/cybertrace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, caseContext, model }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Gemini unavailable.');
      setAiAnswer({ engine: 'gemini', model: data.model, text: data.answer, question: q });
      addAudit('AI_QUERY', `Gemini query: ${q.slice(0, 50)}`);
    } catch {
      setAiAnswer({
        engine: 'offline',
        text: buildOfflineForensicSummary(q, caseContext),
        question: q,
      });
      addAudit('AI_QUERY_OFFLINE', `Offline summary: ${q.slice(0, 50)}`);
    } finally {
      setIsAskingAi(false);
    }
  };

  const handleExportReport = () => {
    if (isReadOnly) return;
    const report = {
      exportedAt: new Date().toISOString(),
      investigator: authSession,
      caseMetadata: caseMeta,
      integrityNotice:
        'SHA-256 hashes verify file integrity since upload; they do not establish original authenticity or legal chain of custody by themselves.',
      evidence,
      locationIntelligence: effectiveLocations,
      timelineCorrelation: correlation,
      aiSummary: aiAnswer,
      auditLog,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${caseMeta.caseId}-forensic-report.json`;
    a.click();
    URL.revokeObjectURL(url);
    addAudit('EXPORT_REPORT', `Exported ${caseMeta.caseId}-forensic-report.json`);
  };

  // Gate UI when not authorized
  if (!authSession) {
    return (
      <div className="page-enter mx-auto max-w-2xl">
        <section className="cyber-surface rounded-2xl p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#19D3B4]/15 text-[#19D3B4] ring-1 ring-[#19D3B4]/35">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#19D3B4]">
                Restricted Investigation Module
              </span>
              <h2 className="text-xl font-extrabold text-white">
                CyberTrace AI — Authorization Required
              </h2>
            </div>
          </div>

          <p className="mb-5 text-sm leading-relaxed text-slate-300">
            This module is restricted to authorized cybercrime investigators and cybersecurity analysts working with lawfully obtained or user-submitted evidence.
          </p>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Investigator / Analyst ID
                </label>
                <input
                  type="text"
                  value={authForm.investigatorId}
                  onChange={(e) => setAuthForm({ ...authForm, investigatorId: e.target.value })}
                  placeholder="e.g. INV-1042"
                  className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white focus:border-[#19D3B4] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Role (RBAC)
                </label>
                <select
                  value={authForm.role}
                  onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white focus:border-[#19D3B4] focus:outline-none"
                >
                  <option value="Authorized Investigator">Authorized Investigator (Full Access)</option>
                  <option value="Cybersecurity Analyst">Cybersecurity Analyst (Full Access)</option>
                  <option value="Read-Only Reviewer">Read-Only Reviewer (View Only)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Lawful Authorization / Case Mandate Reference
              </label>
              <input
                type="text"
                value={authForm.authRef}
                onChange={(e) => setAuthForm({ ...authForm, authRef: e.target.value })}
                placeholder="e.g. AUTH-2026-CYBER-88"
                className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white focus:border-[#19D3B4] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-[#080F1C] p-3.5 text-xs leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={authForm.attested}
                onChange={(e) => setAuthForm({ ...authForm, attested: e.target.checked })}
                className="mt-0.5 accent-[#19D3B4]"
              />
              <span>
                I confirm that all submitted evidence is lawfully obtained or voluntarily provided, and I will not use this tool for unauthorized surveillance or tracking private individuals.
              </span>
            </label>

            {authError && <p className="text-xs font-semibold text-rose-400">{authError}</p>}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#19D3B4] px-5 py-3 text-sm font-bold text-[#080F1C] transition hover:bg-[#2be4c5]"
            >
              Authenticate &amp; Open CyberTrace AI
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="page-enter space-y-6">
      {/* Case Header Bar */}
      <section className="cyber-surface rounded-2xl p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#19D3B4]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#19D3B4]">
                {authSession.role}
              </span>
              <span className="text-xs text-slate-400">
                ID: <strong className="text-white">{authSession.investigatorId}</strong> • Ref:{' '}
                {authSession.authRef}
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold text-white">
              CyberTrace AI — Digital Evidence &amp; Location Intelligence
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleExportReport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#19D3B4] px-3.5 py-2 text-xs font-bold text-[#080F1C] transition hover:bg-[#2be4c5]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Report</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAuthSession(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080F1C] px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Lock Session</span>
            </button>
          </div>
        </div>

        {/* Case Metadata Inputs */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Case Reference ID
            </label>
            <input
              type="text"
              disabled={isReadOnly}
              value={caseMeta.caseId}
              onChange={(e) => setCaseMeta({ ...caseMeta, caseId: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Incident Category
            </label>
            <input
              type="text"
              disabled={isReadOnly}
              value={caseMeta.category}
              onChange={(e) => setCaseMeta({ ...caseMeta, category: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Incident Date &amp; Time (IST UTC+05:30)
            </label>
            <input
              type="datetime-local"
              disabled={isReadOnly}
              value={caseMeta.incidentTime}
              onChange={(e) => setCaseMeta({ ...caseMeta, incidentTime: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>
      </section>

      {/* Evidence Submission + Map Visualization */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Submit Evidence */}
        <section className="cyber-surface rounded-2xl p-5 xl:col-span-6">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#19D3B4]">
            <FileSearch className="h-4 w-4" />
            <span>Submit Lawful Evidence</span>
          </h3>

          {isReadOnly ? (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              Read-Only Reviewer role cannot upload or delete evidence.
            </p>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap gap-1.5">
                {[
                  { id: 'ip', label: 'IP Address' },
                  { id: 'coords', label: 'Coordinates' },
                  { id: 'image', label: 'Photo / EXIF' },
                  { id: 'text', label: 'Header / Message' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setEvTab(t.id);
                      setInputError('');
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      evTab === t.id
                        ? 'bg-[#19D3B4] text-[#080F1C]'
                        : 'bg-[#080F1C] text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {evTab === 'ip' && (
                <form onSubmit={handleAddIp} className="space-y-3">
                  <input
                    type="text"
                    value={ipInput}
                    onChange={(e) => setIpInput(e.target.value)}
                    placeholder="Enter IPv4 or IPv6 (e.g. 8.8.8.8 or 192.168.1.1)"
                    className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={ipSource}
                      onChange={(e) => setIpSource(e.target.value)}
                      placeholder="Source (e.g. Email header)"
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="datetime-local"
                      value={ipTimestamp}
                      onChange={(e) => setIpTimestamp(e.target.value)}
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full rounded-xl bg-[#19D3B4] py-2.5 text-xs font-bold text-[#080F1C] hover:bg-[#2be4c5]"
                  >
                    {isBusy ? 'Looking up IP...' : 'Run Lawful IP Lookup'}
                  </button>
                </form>
              )}

              {evTab === 'coords' && (
                <form onSubmit={handleAddCoordinates} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={latInput}
                      onChange={(e) => setLatInput(e.target.value)}
                      placeholder="Latitude (e.g. 19.0760)"
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={lngInput}
                      onChange={(e) => setLngInput(e.target.value)}
                      placeholder="Longitude (e.g. 72.8777)"
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={coordSource}
                      onChange={(e) => setCoordSource(e.target.value)}
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="datetime-local"
                      value={coordTimestamp}
                      onChange={(e) => setCoordTimestamp(e.target.value)}
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#19D3B4] py-2.5 text-xs font-bold text-[#080F1C] hover:bg-[#2be4c5]"
                  >
                    Validate &amp; Add Coordinates
                  </button>
                </form>
              )}

              {evTab === 'image' && (
                <div className="space-y-3">
                  <input
                    type="datetime-local"
                    value={imgTimestamp}
                    onChange={(e) => setImgTimestamp(e.target.value)}
                    aria-label="Incident timestamp for image"
                    className="w-full rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/20 bg-[#080F1C] py-5 text-xs font-semibold text-slate-200 hover:border-[#19D3B4]/60"
                  >
                    <Upload className="h-4 w-4 text-[#19D3B4]" />
                    <span>Upload Photo / Screenshot (Extracts EXIF GPS + SHA-256)</span>
                  </button>
                </div>
              )}

              {evTab === 'text' && (
                <form onSubmit={handleAddTextEvidence} className="space-y-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={textType}
                      onChange={(e) => setTextType(e.target.value)}
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                    >
                      <option value="Email Header">Email Header</option>
                      <option value="Fraudulent Message">Fraudulent Message</option>
                      <option value="Transaction Record">Transaction Record</option>
                    </select>
                    <input
                      type="datetime-local"
                      value={textTimestamp}
                      onChange={(e) => setTextTimestamp(e.target.value)}
                      className="rounded-xl border border-white/10 bg-[#080F1C] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste email headers, UTR/transaction record, or message text..."
                    className="w-full rounded-xl border border-white/10 bg-[#080F1C] p-3 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#19D3B4] py-2.5 text-xs font-bold text-[#080F1C] hover:bg-[#2be4c5]"
                  >
                    Hash &amp; Log Evidence
                  </button>
                </form>
              )}

              {inputError && (
                <p className="mt-2 text-xs font-semibold text-rose-400">{inputError}</p>
              )}
            </>
          )}
        </section>

        {/* Interactive Map Visualization */}
        <section className="cyber-surface flex flex-col justify-between rounded-2xl p-5 xl:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#19D3B4]">
              <MapPin className="h-4 w-4" />
              <span>Evidence Map Visualization</span>
            </h3>
            {activeMapLocation && (
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                  LOCATION_BADGE_STYLES[activeMapLocation.displayStatus]
                }`}
              >
                {activeMapLocation.evidenceId}: {activeMapLocation.displayStatus}
              </span>
            )}
          </div>

          {activeMapLocation ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080F1C]">
                <iframe
                  title="OpenStreetMap Evidence Location"
                  className="h-56 w-full border-0"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                    activeMapLocation.longitude - 0.15
                  }%2C${activeMapLocation.latitude - 0.15}%2C${
                    activeMapLocation.longitude + 0.15
                  }%2C${activeMapLocation.latitude + 0.15}&layer=mapnik&marker=${
                    activeMapLocation.latitude
                  }%2C${activeMapLocation.longitude}`}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  {activeMapLocation.locationText} • {activeMapLocation.precision}
                </span>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${activeMapLocation.latitude}&mlon=${activeMapLocation.longitude}#map=12/${activeMapLocation.latitude}/${activeMapLocation.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#19D3B4] hover:underline"
                >
                  <span>Open in OpenStreetMap</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ) : (
            <div className="flex h-60 items-center justify-center rounded-xl border border-white/10 bg-[#080F1C] p-6 text-center text-xs text-slate-400">
              Submit a public IP, EXIF-geotagged image, or valid coordinates to plot evidence-supported locations here.
            </div>
          )}
        </section>
      </div>

      {/* Location Intelligence Cards & Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="cyber-surface rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
            Location Intelligence Results
          </h3>
          {effectiveLocations.length === 0 ? (
            <p className="text-xs text-slate-400">No location results recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {effectiveLocations.map((loc) => (
                <div
                  key={loc.id}
                  onClick={() => typeof loc.latitude === 'number' && setSelectedLocId(loc.id)}
                  className="cursor-pointer rounded-xl border border-white/10 bg-[#080F1C] p-3.5 transition hover:border-[#19D3B4]/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                        LOCATION_BADGE_STYLES[loc.displayStatus]
                      }`}
                    >
                      {loc.displayStatus}
                    </span>
                    <span className="text-[11px] font-semibold text-[#19D3B4]">
                      Ref: {loc.evidenceId}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-white">{loc.locationText}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Precision: {loc.precision} • Confidence: {loc.confidence} • Provider: {loc.provider}
                  </p>
                  <p className="mt-1 text-[11px] text-amber-200/90">
                    Limitations: {loc.limitations}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="cyber-surface rounded-2xl p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
            <Clock className="h-4 w-4 text-[#19D3B4]" />
            <span>Investigation Timeline &amp; Integrity Log</span>
          </h3>

          {correlation.timelineNotes.map((note, idx) => (
            <div
              key={idx}
              className="mb-2.5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{note}</span>
            </div>
          ))}

          {evidence.length === 0 ? (
            <p className="text-xs text-slate-400">No evidence items in this case yet.</p>
          ) : (
            <div className="space-y-2.5">
              {evidence.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#080F1C] p-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#19D3B4]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#19D3B4]">
                        {ev.id}
                      </span>
                      <span className="text-xs font-bold text-white">{ev.type}</span>
                      <span className="text-[11px] text-slate-500">
                        {ev.incidentTimestamp || 'Missing timestamp'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{ev.summary}</p>
                    <p className="mt-1 truncate font-mono text-[10px] text-slate-500">
                      SHA-256: {ev.sha256}
                    </p>
                  </div>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => handleDeleteEvidence(ev.id)}
                      aria-label={`Delete ${ev.id}`}
                      className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <p className="text-[11px] text-slate-500">
                Note: SHA-256 hashes verify integrity since upload; they do not establish original authenticity or legal chain of custody by themselves.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Gemini Investigation Assistant */}
      <section className="cyber-surface rounded-2xl p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#19D3B4]">
            <ClipboardList className="h-4 w-4" />
            <span>Gemini Investigation Assistant</span>
          </h3>
          {aiAnswer && (
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              {aiAnswer.engine === 'gemini' ? (
                <>
                  <Cpu className="h-3.5 w-3.5 text-[#19D3B4]" />
                  <span>Gemini ({aiAnswer.model})</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                  <span>Offline Forensic Summary</span>
                </>
              )}
            </span>
          )}
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {INVESTIGATOR_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAskingAi}
              onClick={() => handleAskAssistant(q)}
              className="rounded-lg border border-white/10 bg-[#080F1C] px-2.5 py-1.5 text-xs text-slate-200 transition hover:border-[#19D3B4]/40"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskAssistant(aiQuestion);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            placeholder="Ask an evidence-based question..."
            className="flex-1 rounded-xl border border-white/10 bg-[#080F1C] px-3.5 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={isAskingAi || !aiQuestion.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#19D3B4] px-4 py-2.5 text-xs font-bold text-[#080F1C] disabled:opacity-50"
          >
            {isAskingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Analyze</span>
          </button>
        </form>

        {aiAnswer && (
          <div className="mt-4 whitespace-pre-wrap rounded-xl border border-white/10 bg-[#080F1C] p-4 text-sm leading-relaxed text-slate-200">
            {aiAnswer.text}
          </div>
        )}
      </section>
    </div>
  );
}
