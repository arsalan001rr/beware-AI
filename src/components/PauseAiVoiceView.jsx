import { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  Loader2,
  Radio,
  AlertCircle,
  Lock,
  StopCircle,
  Globe,
} from 'lucide-react';
import { createGeminiLiveSession } from '../utils/geminiLiveClient.js';
import { analyzeWithRules } from '../utils/ruleBasedAnalyzer.js';

const SUGGESTED_QUESTIONS = [
  'Someone says they are calling from my bank. Is it genuine?',
  'A person claims to be a police officer. How do I verify them?',
  'Can you check this organisation?',
  'They say I have to pay a verification fee. Is that normal?',
  'How can I contact the real organisation?',
  'Someone is claiming to be from the CBI. What should I do?',
  'I shared my OTP with someone. Help me.',
  'How do I report cyber fraud in India?',
];

export default function PauseAiVoiceView({ serverStatus }) {
  const [voiceState, setVoiceState] = useState('idle'); // idle | connecting | listening | thinking | speaking
  const [sessionMode, setSessionMode] = useState('none'); // none | gemini-live | browser-fallback
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [voiceError, setVoiceError] = useState('');

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi, I am BEWARE AI. Take a deep breath—you can speak to me naturally or type your question below. I will help you check any suspicious message, call, or link calmly.',
    },
  ]);
  const [textInput, setTextInput] = useState('');
  const [isSendingText, setIsSendingText] = useState(false);
  const [useSearch, setUseSearch] = useState(false);

  const liveSessionRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      liveSessionRef.current?.disconnect();
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const appendOrUpdateTranscript = ({ role, text, streaming }) => {
    if (!text) return;
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (streaming && last && last.role === role && last.streaming) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: `${last.text} ${text}`.replace(/\s+/g, ' ').trim(),
        };
        return updated;
      }
      return [
        ...prev.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          text: text.trim(),
          streaming: Boolean(streaming),
        },
      ];
    });
  };

  const speakFallbackText = (text) => {
    if (isSpeakerMuted || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 0.98;
    utterance.onstart = () => setVoiceState('speaking');
    utterance.onend = () =>
      setVoiceState((prev) => (prev === 'speaking' ? 'idle' : prev));
    window.speechSynthesis.speak(utterance);
  };

  const handleTextQuery = async (questionText, speakReply = false) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: 'user', text: trimmed },
    ]);

    if (sessionMode === 'gemini-live' && liveSessionRef.current) {
      liveSessionRef.current.sendText(trimmed);
      return;
    }

    setIsSendingText(true);
    setVoiceState('thinking');

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-10)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        text: m.text,
      }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          useSearch,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.error || 'Gemini chat unavailable.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: 'assistant',
          text: data.reply,
          sources: data.sources || [],
          badge: 'Gemini AI (Text)',
        },
      ]);
      if (speakReply) {
        speakFallbackText(data.reply);
      } else {
        setVoiceState('idle');
      }
    } catch {
      const offline = analyzeWithRules({ message: trimmed });
      const fallbackReply = `${offline.verdictHeadline} ${offline.calmAdvice} Next step: ${offline.whatToDoNext[0]}`;
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-f`,
          role: 'assistant',
          text: fallbackReply,
          badge: 'Offline Fallback',
        },
      ]);
      if (speakReply) {
        speakFallbackText(fallbackReply);
      } else {
        setVoiceState('idle');
      }
    } finally {
      setIsSendingText(false);
    }
  };

  const startBrowserSpeechFallback = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError(
        'Real-time Gemini Live and browser speech recognition are unavailable. Use Text Chat below.'
      );
      setVoiceState('idle');
      setSessionMode('none');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onstart = () => {
      setSessionMode('browser-fallback');
      setVoiceState('listening');
    };

    recognition.onresult = (event) => {
      const lastResult = event.results[event.results.length - 1];
      const spoken = lastResult?.[0]?.transcript;
      if (spoken) {
        handleTextQuery(spoken, true);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setVoiceError(
          'Microphone permission was denied. You can still type your question below.'
        );
      } else {
        setVoiceError(`Speech recognition error (${event.error}).`);
      }
      setVoiceState('idle');
      setSessionMode('none');
    };

    recognition.onend = () => {
      setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleStartVoice = async () => {
    setVoiceError('');
    setVoiceState('connecting');

    try {
      const tokenRes = await fetch('/api/live-token', { method: 'POST' });
      const tokenData = await tokenRes.json().catch(() => ({}));

      if (!tokenRes.ok || !tokenData?.token) {
        setVoiceError(
          tokenData?.code === 'NO_API_KEY'
            ? 'Gemini Live requires GEMINI_API_KEY on the server. Using Browser Speech Fallback instead.'
            : `${tokenData?.error || 'Gemini Live unavailable.'} Switching to Browser Speech Fallback.`
        );
        startBrowserSpeechFallback();
        return;
      }

      const live = await createGeminiLiveSession({
        token: tokenData.token,
        model: tokenData.model,
        onStateChange: (next) => setVoiceState(next),
        onTranscript: appendOrUpdateTranscript,
        onAudioLevel: (lvl) => setAudioLevel(lvl),
        onError: (msg) => setVoiceError(msg),
        onClose: () => {
          liveSessionRef.current = null;
          setSessionMode('none');
          setVoiceState('idle');
          setAudioLevel(0);
        },
      });

      liveSessionRef.current = live;
      setSessionMode('gemini-live');
    } catch (err) {
      if (err?.code === 'MIC_PERMISSION_DENIED') {
        setVoiceError(err.message);
        setVoiceState('idle');
        setSessionMode('none');
        return;
      }
      setVoiceError(
        `${err?.message || 'Could not start Gemini Live.'} Switching to Browser Speech Fallback.`
      );
      startBrowserSpeechFallback();
    }
  };

  const handleStopVoice = () => {
    liveSessionRef.current?.disconnect();
    liveSessionRef.current = null;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    recognitionRef.current = null;
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSessionMode('none');
    setVoiceState('idle');
    setAudioLevel(0);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    liveSessionRef.current?.setMuted(next);
  };

  const handleInterrupt = () => {
    liveSessionRef.current?.interrupt();
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setVoiceState(sessionMode === 'none' ? 'idle' : 'listening');
  };

  const isSessionActive = voiceState !== 'idle';

  const statusLabel = {
    idle: 'Ready to Talk or Type',
    connecting: 'Connecting Secure Session...',
    listening: 'Listening — Speak Naturally',
    thinking: 'BEWARE AI is Thinking...',
    speaking: 'BEWARE AI is Speaking...',
  }[voiceState];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Column: Voice Studio Control Panel */}
      <section className="cyber-surface flex flex-col justify-between gap-5 rounded-2xl p-5 sm:p-6 xl:col-span-5">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#19D3B4]/35 bg-[#19D3B4]/15 px-3 py-1 text-xs font-bold text-[#19D3B4]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>BEWARE AI • Gemini Live</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                sessionMode === 'gemini-live'
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : sessionMode === 'browser-fallback'
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                    : 'bg-white/10 text-slate-300'
              }`}
            >
              <Radio className="h-3 w-3" />
              <span>
                {sessionMode === 'gemini-live'
                  ? 'Gemini Live (Real-Time)'
                  : sessionMode === 'browser-fallback'
                    ? 'Fallback Mode (Browser Speech)'
                    : serverStatus?.configured
                      ? 'Gemini Live Ready'
                      : 'Fallback / Text Mode'}
              </span>
            </span>
          </div>

          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            BEWARE AI Voice Shield
          </h2>
          <p className="mt-0.5 text-sm font-semibold text-[#5496FF]">
            Your AI-powered digital safety companion.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Speak naturally when you feel panicked or unsure. BEWARE AI listens, calms you down, and gives clear next steps.
          </p>
        </div>

        {/* Animated Microphone + Waveform Visualizer */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#080F1C] p-6 text-center">
          <div className="relative flex items-center justify-center">
            {isSessionActive && (
              <span
                className={`absolute h-28 w-28 rounded-full transition-transform duration-150 ${
                  voiceState === 'speaking'
                    ? 'animate-ping bg-emerald-500/20'
                    : 'bg-teal-500/20'
                }`}
                style={{
                  transform: `scale(${1 + Math.min(0.45, audioLevel * 1.8)})`,
                }}
              />
            )}

            <button
              type="button"
              onClick={isSessionActive ? handleStopVoice : handleStartVoice}
              disabled={voiceState === 'connecting'}
              aria-label={
                isSessionActive ? 'End voice conversation' : 'Start voice conversation'
              }
              className={`relative flex h-24 w-24 items-center justify-center rounded-full shadow-xl transition ${
                isSessionActive
                  ? 'axon-orb-pulse bg-[#FF5252] text-white hover:bg-rose-400'
                  : 'axon-orb-pulse bg-[#AA88FF] text-black hover:bg-[#beA3FF]'
              }`}
            >
              {voiceState === 'connecting' ? (
                <Loader2 className="h-9 w-9 animate-spin" />
              ) : isSessionActive ? (
                <PhoneOff className="h-9 w-9" />
              ) : (
                <Mic className="h-9 w-9" />
              )}
            </button>
          </div>

          <p className="mt-4 text-sm font-bold text-white">{statusLabel}</p>

          {/* Waveform Bars */}
          <div
            className="mt-3 flex h-8 items-center justify-center gap-1.5"
            aria-hidden="true"
          >
            {[0.4, 0.75, 1, 0.85, 0.55, 0.9, 0.65, 0.45].map((mult, idx) => {
              const heightPct =
                voiceState === 'speaking'
                  ? 35 + ((idx * 23) % 60)
                  : isSessionActive
                    ? Math.max(18, Math.min(100, audioLevel * 320 * mult))
                    : 18;
              return (
                <span
                  key={idx}
                  className={`w-1.5 rounded-full transition-all duration-100 ${
                    voiceState === 'speaking'
                      ? 'bg-emerald-400'
                      : isSessionActive
                        ? 'bg-teal-400'
                        : 'bg-slate-700'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>

          {/* Voice Session Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {isSessionActive && (
              <>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isMuted
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : 'border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {isMuted ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" />
                      <span>Mic Muted</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" />
                      <span>Mute Mic</span>
                    </>
                  )}
                </button>

                {voiceState === 'speaking' && (
                  <button
                    type="button"
                    onClick={handleInterrupt}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
                  >
                    <StopCircle className="h-3.5 w-3.5" />
                    <span>Interrupt</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStopVoice}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-rose-400"
                >
                  <PhoneOff className="h-3.5 w-3.5" />
                  <span>End Conversation</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !isSpeakerMuted;
                setIsSpeakerMuted(next);
                if (next && window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
            >
              {isSpeakerMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                  <span>Audio Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-teal-400" />
                  <span>Audio On</span>
                </>
              )}
            </button>
          </div>
        </div>

        {voiceError && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>{voiceError}</span>
          </div>
        )}

        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
          <span>
            Privacy: Voice audio is not recorded or stored by default. Microphone access is only active while you are in a session.
          </span>
        </p>
      </section>

      {/* Right Column: Live Transcript, Suggested Questions & Text Fallback */}
      <section className="cyber-surface flex flex-col justify-between rounded-2xl p-5 sm:p-6 xl:col-span-7">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Live Conversation Transcript
            </h3>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#060b14] px-2.5 py-1 text-[11px] font-medium text-slate-300">
              <input
                type="checkbox"
                checked={useSearch}
                onChange={(e) => setUseSearch(e.target.checked)}
                className="accent-teal-500"
              />
              <Globe className="h-3 w-3 text-teal-400" />
              <span>Google Search Grounding (Text)</span>
            </label>
          </div>

          {/* Messages */}
          <div className="h-80 space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-[#060b14] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-teal-500 font-medium text-slate-950'
                      : 'border border-white/10 bg-[#0d1627] text-slate-100'
                  }`}
                >
                  {msg.badge && (
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-teal-300">
                      {msg.badge}
                    </span>
                  )}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                    <div className="mt-2 border-t border-white/10 pt-1.5 text-[11px] text-slate-400">
                      <span className="font-semibold text-teal-300">Sources: </span>
                      {msg.sources.slice(0, 3).map((s, i) => (
                        <a
                          key={i}
                          href={s.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="mr-2 underline hover:text-white"
                        >
                          {s.title || s.uri}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>

          {/* Suggested Questions */}
          <div className="mt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tap a question to ask BEWARE AI:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isSendingText}
                  onClick={() => handleTextQuery(q, sessionMode === 'browser-fallback')}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-left text-xs text-slate-200 transition hover:border-teal-500/40 hover:bg-teal-500/10 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Text Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!textInput.trim() || isSendingText) return;
            const q = textInput;
            setTextInput('');
            handleTextQuery(q, false);
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type your scam or safety question here (text fallback)..."
            aria-label="Ask BEWARE AI in text"
            className="flex-1 rounded-xl border border-white/10 bg-[#060b14] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isSendingText}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500"
          >
            {isSendingText ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Ask</span>
          </button>
        </form>
      </section>
    </div>
  );
}
