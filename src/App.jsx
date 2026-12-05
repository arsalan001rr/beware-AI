import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AlertCircle, WifiOff, ArrowLeft } from 'lucide-react';
import MainNavigation from './components/MainNavigation.jsx';
import ThreeSlideHome from './components/ThreeSlideHome.jsx';
import OnboardingWalkthrough from './components/OnboardingWalkthrough.jsx';
import { analyzeScam, checkServerStatus } from './utils/analyzeScam.js';
import { analyzeWithRules } from './utils/ruleBasedAnalyzer.js';

const ParticleBackground = lazy(() => import('./components/ParticleBackground.jsx'));
const ScamInputCard = lazy(() => import('./components/ScamInputCard.jsx'));
const ResultsDashboard = lazy(() => import('./components/ResultsDashboard.jsx'));
const TrustCheckView = lazy(() => import('./components/TrustCheckView.jsx'));
const FamilyShieldView = lazy(() => import('./components/FamilyShieldView.jsx'));
const CyberTraceView = lazy(() => import('./components/CyberTraceView.jsx'));
const PauseAiVoiceView = lazy(() => import('./components/PauseAiVoiceView.jsx'));
const LinkShieldView = lazy(() => import('./components/LinkShieldView.jsx'));
const DigitalArrestView = lazy(() => import('./components/DigitalArrestView.jsx'));
const SafetyDashboardView = lazy(() => import('./components/SafetyDashboardView.jsx'));
const PanicModeModal = lazy(() => import('./components/PanicModeModal.jsx'));
const FamilyAlertModal = lazy(() => import('./components/FamilyAlertModal.jsx'));
const SettingsModal = lazy(() => import('./components/SettingsModal.jsx'));

function ModuleLoadingFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading module"
      className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] p-8 text-center"
    >
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#2A2A2A] border-t-[#AA88FF]" />
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#8A8A8A]">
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

const STORAGE_KEY = 'pause-and-check-settings-v1';
const HISTORY_STORAGE_KEY = 'pause-and-check-history-v1';
const ONBOARDING_STORAGE_KEY = 'pause_check_onboarding_completed_v1';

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
    const raw = localStorage.getItem(STORAGE_KEY);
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
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [serverStatus, setServerStatus] = useState({
    reachable: false,
    configured: false,
  });

  const [activeView, setActiveView] = useState('home'); // 'home' | 'shield' | 'trustcheck' | 'family' | 'cybertrace' | 'voice' | 'links' | 'digital-arrest' | 'safety'
  const [activeSlide, setActiveSlide] = useState(0);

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
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) !== 'true';
    } catch {
      return true;
    }
  });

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

  const handleScrollToSlide = useCallback((slideIdx) => {
    setActiveView('home');
    setActiveSlide(slideIdx);
    requestAnimationFrame(() => {
      const target = document.querySelector(`[data-slide-index="${slideIdx}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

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
    setActiveView('shield');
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
    recordAnalysis(
      {
        ...fallback,
        fallbackReason: 'Switched to Offline Rule-Based Shield.',
      },
      message
    );
  };

  const handleReset = () => {
    setMessage('');
    setActiveSampleId(null);
    setImageData(null);
    setImageError('');
    setResult(null);
    setApiError('');
  };

  const handleDeleteHistoryItem = (id) => {
    persistHistory(history.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const isAiActive =
    settings.mode !== 'offline' &&
    serverStatus?.reachable &&
    serverStatus?.configured;

  const handleShareToFamilyShield = async (analysis) => {
    const token =
      familySession?.token || localStorage.getItem('pause-and-check-family-token-v1');
    if (!token) {
      setActiveView('family');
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
        setActiveView('family');
      }
    } catch {
      setActiveView('family');
    }
  };

  const viewTitles = {
    shield: 'SCAM CHECKER',
    trustcheck: 'TRUSTCHECK AI — CONTACT VERIFICATION',
    family: 'FAMILYSHIELD — PROTECT YOUR FAMILY TOGETHER',
    cybertrace: 'CYBERTRACE AI — DIGITAL FORENSICS',
    voice: 'PAUSE AI — VOICE ASSISTANT',
    links: 'LINK SHIELD — SAFE URL INSPECTOR',
    'digital-arrest': 'DIGITAL ARREST PROTECTION',
    safety: 'MY SAFETY DASHBOARD',
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-black text-[#DDDDDD]">
      {/* Persistent GPU Three.js Particle Engine */}
      <Suspense fallback={null}>
        <ParticleBackground />
      </Suspense>

      {/* Fixed Minimal Navigation */}
      <MainNavigation
        activeView={activeView}
        activeSlide={activeSlide}
        onNavigateSlide={handleScrollToSlide}
        onNavigateView={setActiveView}
        onReplayTour={() => setShowOnboarding(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenPanicMode={() => setIsPanicModalOpen(true)}
      />

      {activeView === 'home' ? (
        <ThreeSlideHome
          activeSlide={activeSlide}
          setActiveSlide={setActiveSlide}
          isAiActive={isAiActive}
          familySession={familySession}
          onOpenTool={setActiveView}
          onScrollToSlide={handleScrollToSlide}
          onOpenPanicMode={() => setIsPanicModalOpen(true)}
          onReplayTour={() => setShowOnboarding(true)}
        />
      ) : (
        <main className="relative z-10 w-full px-4 pt-22 pb-12 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A2A] pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA88FF]">
                PAUSE &amp; CHECK // ACTIVE MODULE
              </p>
              <h1 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-2xl">
                {viewTitles[activeView]}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                className="rounded-lg border border-[#2A2A2A] bg-[#111111] px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] transition hover:border-[#AA88FF]/50 hover:text-white"
              >
                Replay Tour
              </button>
              <button
                type="button"
                onClick={() => setActiveView('home')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#AA88FF]/40 bg-[#AA88FF]/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#AA88FF] transition hover:bg-[#AA88FF] hover:text-black"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Slides</span>
              </button>
            </div>
          </div>

          <Suspense fallback={<ModuleLoadingFallback />}>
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
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#FF5252]/40 bg-[#FF5252]/10 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5252]" />
                      <div>
                        <p className="text-sm font-bold text-[#FF5252]">
                          Gemini AI Check Unavailable
                        </p>
                        <p className="mt-0.5 text-xs text-[#DDDDDD]">{apiError}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunOfflineFallback}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#2A2A2A] bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#AA88FF]"
                    >
                      <WifiOff className="h-3.5 w-3.5 text-[#F5B942]" />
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

            {activeView === 'trustcheck' && (
              <TrustCheckView
                mode={settings.mode}
                model={settings.model}
                onAskPauseAi={() => setActiveView('voice')}
              />
            )}

            {activeView === 'family' && (
              <FamilyShieldView onAuthChange={setFamilySession} />
            )}

            {activeView === 'cybertrace' && (
              <CyberTraceView model={settings.model} />
            )}

            {activeView === 'voice' && (
              <PauseAiVoiceView serverStatus={serverStatus} />
            )}

            {activeView === 'links' && <LinkShieldView />}

            {activeView === 'digital-arrest' && (
              <DigitalArrestView
                onOpenFamilyAlert={() => setIsFamilyModalOpen(true)}
              />
            )}

            {activeView === 'safety' && (
              <SafetyDashboardView
                history={history}
                onDeleteHistoryItem={handleDeleteHistoryItem}
                onClearHistory={handleClearHistory}
                onViewResult={(item) => {
                  setResult(item.analysis);
                  setActiveView('shield');
                }}
              />
            )}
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
          />
        )}
      </Suspense>

      {showOnboarding && (
        <OnboardingWalkthrough onComplete={handleCompleteOnboarding} />
      )}
    </div>
  );
}
