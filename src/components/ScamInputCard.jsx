import { useRef, useState } from 'react';
import {
  Sparkles,
  Upload,
  X,
  SearchCheck,
  RotateCcw,
  MessageSquareWarning,
  Loader2,
  Image as ImageIcon,
  Cpu,
  WifiOff,
} from 'lucide-react';
import { SAMPLE_SCAMS } from '../data/sampleScams.js';

export default function ScamInputCard({
  message,
  onMessageChange,
  imagePreview,
  imageName,
  imageError,
  onImageSelect,
  onImageRemove,
  onSelectSample,
  onAnalyze,
  onReset,
  isAnalyzing,
  activeSampleId,
  isAiActive,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const canSubmit = (message.trim().length > 0 || Boolean(imagePreview)) && !isAnalyzing;

  return (
    <section className="cyber-surface page-enter w-full rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-[#5496FF]">
            <MessageSquareWarning className="h-3.5 w-3.5" />
            <span>AI Scam Message Detector</span>
          </div>
          <h2 className="text-lg font-bold text-white sm:text-xl">
            Check a suspicious message or screenshot
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Paste any SMS, WhatsApp message, email, or drag-and-drop a screenshot below.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
            isAiActive
              ? 'border-[#2E7BFF]/35 bg-[#2E7BFF]/15 text-[#5496FF]'
              : 'border-[#FF7A2F]/35 bg-[#FF7A2F]/15 text-[#FF9D66]'
          }`}
        >
          {isAiActive ? (
            <>
              <Cpu className="h-3.5 w-3.5" />
              <span>AI Analysis Ready (Estimate)</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span>Offline Rule Shield</span>
            </>
          )}
        </span>
      </div>

      {/* Three Example Scenario Buttons */}
      <div className="mb-5">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Try an example scam scenario:
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {SAMPLE_SCAMS.map((sample) => {
            const isActive = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                className={`cyber-card-hover flex flex-col items-start rounded-xl border p-3 text-left ${
                  isActive
                    ? 'border-[#19D3B4]/60 bg-[#19D3B4]/10 ring-1 ring-[#19D3B4]/30'
                    : 'border-white/[0.08] bg-[#101B2C]'
                }`}
              >
                <span className="text-sm font-semibold text-white">
                  {sample.label}
                </span>
                <span className="mt-1 inline-flex items-center rounded-md border border-white/10 bg-[#080F1C] px-2 py-0.5 text-[11px] font-medium text-[#19D3B4]">
                  {sample.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Column Input Area on Desktop: Message Left, Drag-and-Drop Screenshot Right */}
      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="scam-message-input"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Suspicious message text
            </label>
            <span className="text-xs text-slate-500">
              {message.length} characters
            </span>
          </div>
          <textarea
            id="scam-message-input"
            rows={6}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Paste the WhatsApp message, SMS, email, job offer, or what the caller told you..."
            className="w-full rounded-xl border border-white/10 bg-[#080F1C] p-3.5 text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition focus:border-[#19D3B4]/70 focus:outline-none focus:ring-2 focus:ring-[#19D3B4]/20"
          />
        </div>

        {/* Drag-and-Drop Screenshot Upload */}
        <div className="flex flex-col lg:col-span-4">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Screenshot upload (optional)
          </span>

          {!imagePreview ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
                isDragging
                  ? 'border-[#19D3B4] bg-[#19D3B4]/10'
                  : 'border-white/15 bg-[#080F1C]/80 hover:border-[#19D3B4]/50 hover:bg-[#19D3B4]/[0.04]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
                id="screenshot-upload"
              />
              <Upload
                className={`mb-2 h-6 w-6 ${
                  isDragging ? 'text-[#19D3B4]' : 'text-slate-400'
                }`}
              />
              <p className="text-sm font-medium text-slate-200">
                {isDragging
                  ? 'Drop screenshot here'
                  : 'Drag & drop or upload screenshot'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                PNG, JPG, or WEBP up to 5 MB
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#142238] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#19D3B4]/50 hover:text-white"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[#19D3B4]" />
                <span>Choose Screenshot</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-1 items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#080F1C] p-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Uploaded screenshot preview"
                  className="h-20 w-20 shrink-0 rounded-lg border border-white/15 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {imageName || 'Screenshot attached'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#19D3B4]">
                    Ready for multimodal analysis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onImageRemove}
                aria-label="Remove screenshot"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/25"
              >
                <X className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          )}

          {imageError && (
            <p className="mt-2 text-xs font-medium text-rose-400">{imageError}</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={onAnalyze}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#19D3B4] px-5 py-3.5 text-sm font-bold text-[#080F1C] shadow-[0_6px_20px_rgba(25,211,180,0.25)] transition hover:bg-[#2be4c5] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500 disabled:shadow-none"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing Threat Signals...</span>
            </>
          ) : (
            <>
              <SearchCheck className="h-4 w-4" />
              <span>Check Now</span>
            </>
          )}
        </button>

        {(message.length > 0 || imagePreview) && (
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#101B2C] px-4 py-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-[#19D3B4]" />
        <span>
          Uses Gemini AI when configured on the server, and automatically falls back to our offline Rule-Based Shield.
        </span>
      </p>
    </section>
  );
}
