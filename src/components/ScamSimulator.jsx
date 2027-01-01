import { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  Award,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import {
  SIMULATOR_PROGRESS_KEY,
  SCAM_SIMULATIONS,
} from '../data/scamSimulations.js';

function loadProgress() {
  try {
    const raw = localStorage.getItem(SIMULATOR_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function ScamSimulator() {
  const [difficulty, setDifficulty] = useState('ALL');
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [progress, setProgress] = useState(loadProgress);

  const filtered = SCAM_SIMULATIONS.filter(
    (s) => difficulty === 'ALL' || s.difficulty === difficulty
  );
  const current = filtered[index] || filtered[0];

  const completedCount = Object.keys(progress).length;
  const safeCount = Object.values(progress).filter((v) => v === true).length;

  const handleChoose = (optIdx) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    const chosen = current.options[optIdx];
    const next = { ...progress, [current.id]: Boolean(chosen?.isSafe) };
    setProgress(next);
    try {
      localStorage.setItem(SIMULATOR_PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleNext = () => {
    setSelectedIdx(null);
    setIndex((prev) => (prev + 1) % filtered.length);
  };

  const handleResetProgress = () => {
    setProgress({});
    setSelectedIdx(null);
    setIndex(0);
    try {
      localStorage.removeItem(SIMULATOR_PROGRESS_KEY);
    } catch {
      // Ignore storage error
    }
  };

  return (
    <div className="space-y-5">
      <section className="cyber-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono-tech flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5496FF]">
              <Award className="h-3.5 w-3.5" />
              <span>INTERACTIVE SCAM SIMULATOR // SAFE PRACTICE</span>
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-semibold text-white">
              Practice spotting real Indian scam traps
            </h3>
            <p className="mt-1 text-xs text-[#9DB0CE]">
              Completed {completedCount} / {SCAM_SIMULATIONS.length} scenarios ({safeCount} safe responses). Progress stays locally on your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setDifficulty(lvl);
                  setIndex(0);
                  setSelectedIdx(null);
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  difficulty === lvl
                    ? 'bg-[#2E7BFF] text-white'
                    : 'border border-white/15 bg-[#08111E] text-[#9DB0CE] hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#9DB0CE] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {current && (
        <section className="cyber-surface rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#2E7BFF]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5496FF]">
                {current.difficulty}
              </span>
              <span className="font-mono-tech text-[11px] text-[#9DB0CE]">
                {current.channel} • Scenario {index + 1} of {filtered.length}
              </span>
            </div>
            {progress[current.id] !== undefined && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4ADE80]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Practiced</span>
              </span>
            )}
          </div>

          <h4 className="mt-4 text-lg font-bold text-white">{current.title}</h4>
          <blockquote className="mt-3 rounded-xl border border-white/15 bg-[#08111E] p-4 text-sm leading-relaxed text-[#E6ECF8]">
            {current.prompt}
          </blockquote>

          <div className="mt-5 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9DB0CE]">
              How would you respond?
            </p>
            {current.options.map((opt, optIdx) => {
              const isChosen = selectedIdx === optIdx;
              const showResult = selectedIdx !== null;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleChoose(optIdx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-xs leading-relaxed transition sm:text-sm ${
                    showResult
                      ? opt.isSafe
                        ? 'border-[#22C55E]/60 bg-[#22C55E]/10 text-white'
                        : isChosen
                          ? 'border-[#FF4D4F]/60 bg-[#FF4D4F]/10 text-white'
                          : 'border-white/10 bg-[#08111E] text-[#9DB0CE]'
                      : 'border-white/15 bg-[#08111E] text-[#E6ECF8] hover:border-[#2E7BFF]'
                  }`}
                >
                  <span className="font-mono-tech mt-0.5 text-xs font-bold text-[#5496FF]">
                    {optIdx === 0 ? 'A' : 'B'}.
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {selectedIdx !== null && (
            <div className="mt-5 space-y-4 rounded-xl border border-white/15 bg-[#08111E] p-4">
              <div className="flex items-start gap-2.5">
                {current.options[selectedIdx].isSafe ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4ADE80]" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7875]" />
                )}
                <p className="text-xs leading-relaxed text-white sm:text-sm">
                  {current.options[selectedIdx].feedback}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9DB0CE]">
                  Key Warning Signs:
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-[#E6ECF8]">
                  {current.redFlags.map((flag) => (
                    <li key={flag}>• {flag}</li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2E7BFF] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#5496FF]"
                >
                  <span>Next Scenario</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
