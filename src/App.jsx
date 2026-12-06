import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AlertCircle, WifiOff, ArrowLeft } from 'lucide-react';
import MainNavigation from './components/MainNavigation.jsx';
import BewareAiHome from './components/BewareAiHome.jsx';
import OnboardingWalkthrough from './components/OnboardingWalkthrough.jsx';
import { analyzeScam, checkServerStatus } from './utils/analyzeScam.js';
import { analyzeWithRules } from './utils/ruleBasedAnalyzer.js';
import { LanguageProvider } from './utils/i18n.jsx';

const ParticleBackground = lazy(() => import('./components/ParticleBackground.jsx'));
const UpiBankCheckerView = lazy(() => import('./components/UpiBankCheckerView.jsx'));
const FamilyImpersonationShieldView = lazy(() =>
  import('./components/FamilyImpersonationShieldView.jsx')
);
const ScamInputCard = lazy(() => import('./components/ScamInputCard.jsx'));
const ResultsDashboard = lazy(() => import('./components/ResultsDashboard.jsx'));
const PhoneCheckerView = lazy(() => import('./components/PhoneCheckerView.jsx'));
const LinkShieldView = lazy(() => import('./components/LinkShieldView.jsx'));
const TrustCheckView = lazy(() => import('./components/TrustCheckView.jsx'));
const CyberTraceView = lazy(() => import('./components/CyberTraceView.jsx'));
const VoiceShieldView = lazy(() => import('./components/VoiceShieldView.jsx'));
const DigitalArrestView = lazy(() => import('./components/DigitalArrestView.jsx'));
const SafetyDashboardView = lazy(() => import('./components/SafetyDashboardView.jsx'));
const EmergencyAssistanceView = lazy(() =>
  import('./components/EmergencyAssistanceView.jsx')
);
const AwarenessLibraryView = lazy(() =>
  import('./components/AwarenessLibraryView.jsx')
);
const AdminDashboardView = lazy(() => import('./components/AdminDashboardView.jsx'));
const InfoPagesView = lazy(() => import('./components/InfoPagesView.jsx'));
const PanicModeModal = lazy(() => import('./components/PanicModeModal.jsx'));
const FamilyAlertModal = lazy(() => import('./components/FamilyAlertModal.jsx'));
const SettingsModal = lazy(() => import('./components/SettingsModal.jsx'));

const STORAGE_KEY = 'beware-ai-settings-v1';
const HISTORY_STORAGE_KEY = 'beware-ai-history-v1';
const ONBOARDING_STORAGE_KEY = 'beware_ai_onboarding_completed_v1';
const LEGACY_STORAGE_KEYS = [
  'pause-and-check-settings-v1',
  'pause-and-check-history-v1',
  'pause_check_onboarding_completed_v1',
  'pause-and-check-family-token-v1',
];

const VALID_VIEWS = new Set([
  'home',
  'upi-bank',
  'bank-checker',
  'family',
  'shield',
  'phone',
  'links',
  'trustcheck',
  'cybertrace',
  'voice',
  'digital-arrest',
  'safety',
  'library',
  'emergency',
  'about',
  'tools',
  'contact',
  'privacy',
  'terms',
  'disclaimer',
  'admin',
]);

const DEFAULT_SETTINGS = {
  mode: 'auto',
  endpoint: '/api/analyze',
  model: 'gemini-2.5-flash',
  familyContact: {
    name: '',
    phone: '',
  },
};

function loadSettings() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('pause-and-check-settings-v1');
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      familyContact: {
        ...DEFAULT_SETTINGS.familyContact,
        ...(parsed.familyContact || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadHistory() {
  try {
    const raw =
      localStorage.getItem(HISTORY_STORAGE_KEY) ||
      localStorage.getItem('pause-and-check-history-v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getInitialViewFromHash() {
  const hash = window.location.hash.replace(/^#/, '').trim();
  return VALID_VIEWS.has(hash) ? hash : 'home';
}

function ModuleLoadingFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading module"
      className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0B1325] p-8 text-center"
    >
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-[#2E7BFF]" />
      <p className="font-mono-tech mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#9DB0CE]">
        Loading security module...
      </p>
    </div>
  );
}

function ShieldAnalysisSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Analyzing message"
      className="cyber-surface w-full animate-pulse rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-48 rounded-full bg-white/10" />
        <div className="h-8 w-36 rounded-lg bg-white/10" />
      </div>
      <div className="mb-5 h-36 w-full rounded-2xl bg-white/[0.06]" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-44 rounded-xl bg-white/[0.05]" />
        <div className="h-44 rounded-xl bg-white/[0.05]" />
      </div>
    </section>
  );
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [serverStatus, setServerStatus] = useState({
    reachable: false,
    configured: false,
  });

  const [activeView, setActiveView] = useState(getInitialViewFromHash);
  const [message, setMessage] = useState('');
  const [activeSampleId, setActiveSampleId] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [imageError, setImageError] = useState('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [sharedToFamily, setSharedToFamily] = useState(false);
  const [familySession, setFamilySession] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [apiError, setApiError] = useState('');

  const [isPanicModalOpen, setIsPanicModalOpen] = useState(false);
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const navigateView = useCallback((nextView) => {
    const safeView = VALID_VIEWS.has(nextView) ? nextView : 'home';
    setActiveView(safeView);
    const targetHash = safeView === 'home' ? '' : `#${safeView}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveView(getInitialViewFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const persistHistory = (nextHistory) => {
    setHistory(nextHistory);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleCompleteOnboarding = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage quota errors
    }
    setShowOnboarding(false);
  };

  const refreshServerStatus = useCallback(async (endpointUrl) => {
    const status = await checkServerStatus(endpointUrl);
    setServerStatus(status);
    return status;
  }, []);

  useEffect(() => {
    let cancelled = false;
    checkServerStatus(settings.endpoint).then((status) => {
      if (!cancelled) {
        setServerStatus(status);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [settings.endpoint]);

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetDefaults = () => {
    handleSaveSettings(DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  };

  const handleMessageChange = (value) => {
    setMessage(value);
    setActiveSampleId(null);
    setApiError('');
  };

  const handleSelectSample = (sample) => {
    setMessage(sample.message);
    setActiveSampleId(sample.id);
    setApiError('');
    navigateView('shield');
  };

  const handleImageSelect = (file) => {
    setImageError('');
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setImageError('Please choose a PNG, JPG, or WEBP image.');
      return;
    }
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setImageError('Image is too large. Please upload a screenshot under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      setImageData({
        preview: dataUrl,
        base64,
        mimeType: file.type,
        name: file.name,
      });
    };
    reader.onerror = () => {
      setImageError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = () => {
    setImageData(null);
    setImageError('');
  };

  const recordAnalysis = (analysis, inputMessage) => {
    setResult(analysis);
    setSharedToFamily(false);
    const sanitizedPreview = (inputMessage || '').trim().slice(0, 90);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      preview: sanitizedPreview,
      analysis,
    };
    persistHistory([entry, ...history.slice(0, 19)]);
  };

  const runAnalysisForText = async (inputMsg, hasImg = false) => {
    setIsAnalyzing(true);
    setApiError('');

    try {
      const analysis = await analyzeScam({
        message: inputMsg,
        imageBase64: hasImg ? imageData?.base64 || '' : '',
        imageMimeType: hasImg ? imageData?.mimeType || '' : '',
        mode: settings.mode,
        endpoint: settings.endpoint,
        model: settings.model,
      });
      recordAnalysis(analysis, inputMsg);
    } catch (err) {
      setApiError(
        err?.message ||
          'Could not complete Gemini AI check. You can switch to Offline Rule-Based Shield below.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = () => runAnalysisForText(message, true);

  const handleRunOfflineFallback = () => {
    setApiError('');
    const fallback = analyzeWithRules({
      message,
      hasImage: Boolean(imageData?.base64),
    });
    recordAnalysis(fallback, message);
  };

  const handleReset = () => {
    setMessage('');
    setActiveSampleId(null);
    setImageData(null);
    setImageError('');
    setResult(null);
    setSharedToFamily(false);
    setApiError('');
  };

  const handleDeleteHistoryItem = (id) => {
    persistHistory(history.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const handleEraseAllLocalData = () => {
    setResult(null);
    setMessage('');
    setImageData(null);
    setFamilySession(null);
    persistHistory([]);
    try {
      for (const k of [
        STORAGE_KEY,
        HISTORY_STORAGE_KEY,
        ONBOARDING_STORAGE_KEY,
        'beware-ai-family-token-v1',
        'beware-ai-lang-v1',
        ...LEGACY_STORAGE_KEYS,
      ]) {
        localStorage.removeItem(k);
      }
      sessionStorage.removeItem('beware-ai-admin-token-v1');
    } catch {
      // Ignore storage cleanup error
    }
  };

  const isAiActive =
    settings.mode !== 'offline' &&
    serverStatus?.reachable &&
    serverStatus?.configured;

  const handleShareToFamilyShield = async (analysis) => {
    const token =
      familySession?.token ||
      localStorage.getItem('beware-ai-family-token-v1') ||
      localStorage.getItem('pause-and-check-family-token-v1');
    if (!token) {
      navigateView('family');
      return;
    }
    try {
      const res = await fetch('/api/family?action=share-scam-alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          riskLevel: analysis.riskLevel,
          riskScore: analysis.riskScore,
          scamType: analysis.scamType,
          verdictHeadline: analysis.verdictHeadline,
          recommendedActions: analysis.whatToDoNext,
        }),
      });
      if (res.ok) {
        setSharedToFamily(true);
      } else {
        navigateView('family');
      }
    } catch {
      navigateView('family');
    }
  };

  const viewTitles = {
    'upi-bank': 'UPI ID & PAYMENT SAFETY CHECKER',
    'bank-checker': 'BANK ACCOUNT & IFSC VERIFICATION',
    family: 'FAMILY IMPERSONATION SHIELD & LIVE CIRCLE',
    shield: 'AI SCAM MESSAGE & SCREENSHOT DETECTOR',
    phone: 'PHONE NUMBER SAFETY CHECKER',
    links: 'WEBSITE & URL SAFETY CHECKER',
    trustcheck: 'TRUSTCHECK AI — CALLER VERIFICATION',
    cybertrace: 'CYBERTRACE AI — DIGITAL FORENSICS',
    voice: 'BEWARE AI — VOICE SAFETY ASSISTANT',
    'digital-arrest': 'DIGITAL ARREST PROTECTION GUIDE',
    safety: 'MY SAFETY DASHBOARD',
    library: 'SCAM AWARENESS LIBRARY',
    emergency: 'EMERGENCY ASSISTANCE (1930)',
    about: 'ABOUT BEWARE AI',
    tools: 'ALL SECURITY TOOLS',
    contact: 'CONTACT & FEEDBACK',
    privacy: 'PRIVACY POLICY',
    terms: 'TERMS & CONDITIONS',
    disclaimer: 'DISCLAIMER & LIMITATIONS',
    admin: 'OPERATIONS CONSOLE',
  };

  return (
    <LanguageProvider>
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0F1D2E] text-[#F4F7FC]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#2E7BFF] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>
      {activeView !== 'home' && (
        <Suspense fallback={null}>
          <ParticleBackground />
        </Suspense>
      )}

      <MainNavigation
        activeView={activeView}
        onNavigateView={navigateView}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenPanicMode={() => setIsPanicModalOpen(true)}
      />

      {activeView === 'home' ? (
        <div id="main-content">
          <BewareAiHome
            isAiActive={isAiActive}
            onOpenTool={navigateView}
            onOpenPanicMode={() => setIsPanicModalOpen(true)}
            onReplayTour={() => setShowOnboarding(true)}
          />
        </div>
      ) : (
        <main id="main-content" className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-24 pb-16 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
                BEWARE AI // ACTIVE MODULE
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {viewTitles[activeView] || 'BEWARE AI'}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateView('home')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E7BFF]/45 bg-[#2E7BFF]/15 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#5496FF] transition hover:bg-[#2E7BFF] hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Home</span>
              </button>
            </div>
          </div>

          <Suspense fallback={<ModuleLoadingFallback />}>
            {(activeView === 'upi-bank' || activeView === 'bank-checker') && (
              <UpiBankCheckerView
                key={activeView}
                initialTab={activeView === 'bank-checker' ? 'bank' : 'upi'}
              />
            )}

            {activeView === 'family' && (
              <FamilyImpersonationShieldView onAuthChange={setFamilySession} />
            )}

            {activeView === 'shield' && (
              <div className="space-y-6">
                <ScamInputCard
                  message={message}
                  onMessageChange={handleMessageChange}
                  imagePreview={imageData?.preview || ''}
                  imageName={imageData?.name || ''}
                  imageError={imageError}
                  onImageSelect={handleImageSelect}
                  onImageRemove={handleImageRemove}
                  onSelectSample={handleSelectSample}
                  onAnalyze={handleAnalyze}
                  onReset={handleReset}
                  isAnalyzing={isAnalyzing}
                  activeSampleId={activeSampleId}
                  isAiActive={isAiActive}
                />

                {apiError && (
                  <div
                    role="alert"
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#FF4D4F]/40 bg-[#FF4D4F]/10 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4D4F]" />
                      <div>
                        <p className="text-sm font-bold text-[#FF7875]">
                          Gemini AI Check Unavailable
                        </p>
                        <p className="mt-0.5 text-xs text-[#E6ECF8]">{apiError}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunOfflineFallback}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#111C33] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#2E7BFF]"
                    >
                      <WifiOff className="h-3.5 w-3.5 text-[#FF9D66]" />
                      <span>Use Offline Shield</span>
                    </button>
                  </div>
                )}

                {isAnalyzing ? (
                  <ShieldAnalysisSkeleton />
                ) : (
                  <ResultsDashboard
                    result={result}
                    onOpenFamilyAlert={() => setIsFamilyModalOpen(true)}
                    onShareToFamilyShield={handleShareToFamilyShield}
                    sharedToFamily={sharedToFamily}
                  />
                )}
              </div>
            )}

            {activeView === 'phone' && <PhoneCheckerView />}

            {activeView === 'links' && <LinkShieldView />}

            {activeView === 'trustcheck' && (
              <TrustCheckView
                mode={settings.mode}
                model={settings.model}
                onAskVoiceAi={() => navigateView('voice')}
              />
            )}

            {activeView === 'cybertrace' && <CyberTraceView model={settings.model} />}

            {activeView === 'voice' && <VoiceShieldView serverStatus={serverStatus} />}

            {activeView === 'digital-arrest' && (
              <DigitalArrestView onOpenFamilyAlert={() => setIsFamilyModalOpen(true)} />
            )}

            {activeView === 'safety' && (
              <SafetyDashboardView
                history={history}
                onDeleteHistoryItem={handleDeleteHistoryItem}
                onClearHistory={handleClearHistory}
                onViewResult={(item) => {
                  setResult(item.analysis);
                  navigateView('shield');
                }}
              />
            )}

            {activeView === 'library' && (
              <AwarenessLibraryView onOpenTool={navigateView} />
            )}

            {activeView === 'emergency' && (
              <EmergencyAssistanceView
                onOpenDigitalArrest={() => navigateView('digital-arrest')}
              />
            )}

            {['about', 'tools', 'contact', 'privacy', 'terms', 'disclaimer'].includes(activeView) && (
              <InfoPagesView page={activeView} onNavigateView={navigateView} />
            )}

            {activeView === 'admin' && <AdminDashboardView />}
          </Suspense>
        </main>
      )}

      <Suspense fallback={null}>
        {isPanicModalOpen && (
          <PanicModeModal
            onClose={() => setIsPanicModalOpen(false)}
            onOpenFamilyAlert={() => setIsFamilyModalOpen(true)}
          />
        )}

        {isFamilyModalOpen && (
          <FamilyAlertModal
            onClose={() => setIsFamilyModalOpen(false)}
            result={result}
            originalMessage={message}
            familyContact={settings.familyContact}
          />
        )}

        {isSettingsOpen && (
          <SettingsModal
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onResetDefaults={handleResetDefaults}
            serverStatus={serverStatus}
            onRefreshStatus={refreshServerStatus}
            onReplayTour={() => setShowOnboarding(true)}
            onEraseAllLocalData={handleEraseAllLocalData}
          />
        )}
      </Suspense>

      {showOnboarding && <OnboardingWalkthrough onComplete={handleCompleteOnboarding} />}
    </div>
    </LanguageProvider>
  );
}
