import { Loader2 } from 'lucide-react';

export function BewareAiMark({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 8L12 16.5V31.5C12 44.2 20.5 53.7 32 57C43.5 53.7 52 44.2 52 31.5V16.5L32 8Z"
        fill="#0F1D2E"
        stroke="#2E7BFF"
        strokeWidth="2.75"
        strokeLinejoin="round"
      />
      <path
        d="M32 20L35.2 27.6L43 31L35.2 34.4L32 42L28.8 34.4L21 31L28.8 27.6L32 20Z"
        fill="#FFFFFF"
      />
      <circle cx="48" cy="14" r="3.5" fill="#FF4D4F" />
    </svg>
  );
}

export function BrandLogo({ onClick, subtitle = false, darkText = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left transition hover:opacity-85"
    >
      <BewareAiMark className="h-8 w-8 shrink-0" />
      <div className="leading-none">
        <div className="flex items-baseline gap-1">
          <span
            className={`font-display text-2xl font-semibold tracking-tight ${
              darkText ? 'text-[#0F1D2E]' : 'text-white'
            }`}
          >
            beware<span className="text-[#2E7BFF]">.</span>
          </span>
          <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] text-[#5496FF]">
            AI
          </span>
        </div>
        {subtitle && (
          <p
            className={`mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] ${
              darkText ? 'text-[#0F1D2E]/65' : 'text-[#9DB0CE]'
            }`}
          >
            Stop. Check. Stay Safe.
          </p>
        )}
      </div>
    </button>
  );
}

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#2E7BFF] px-6 py-3 text-xs font-semibold tracking-wide text-white shadow-lg shadow-[#2E7BFF]/25 transition hover:bg-[#5496FF] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3 text-xs font-medium tracking-wide text-[#F4F7FC] transition hover:border-[#5496FF] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function RiskBadge({ level, label }) {
  const styles = {
    HIGH: 'border-[#FF4D4F]/50 bg-[#FF4D4F]/15 text-[#FF7875]',
    RED: 'border-[#FF4D4F]/50 bg-[#FF4D4F]/15 text-[#FF7875]',
    MEDIUM: 'border-[#FF7A2F]/50 bg-[#FF7A2F]/15 text-[#FF9D66]',
    AMBER: 'border-[#FF7A2F]/50 bg-[#FF7A2F]/15 text-[#FF9D66]',
    LOW: 'border-[#22C55E]/45 bg-[#22C55E]/15 text-[#4ADE80]',
    GREEN: 'border-[#22C55E]/45 bg-[#22C55E]/15 text-[#4ADE80]',
    GREY: 'border-slate-500/40 bg-[#13243A] text-[#9DB0CE]',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
        styles[level] || styles.MEDIUM
      }`}
    >
      {label || level}
    </span>
  );
}

export function ToolCard({ code, title, description, actionLabel, icon: Icon, onClick }) {
  return (
    <div className="axon-card flex flex-col justify-between rounded-2xl p-6">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] text-[#9DB0CE]">
            {code}
          </span>
          {Icon && (
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2E7BFF]/30 bg-[#0F1D2E] text-[#5496FF]">
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
        <h3 className="text-base font-bold tracking-tight text-white">
          {title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#9DB0CE]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onClick}
        className="mt-6 w-full rounded-full border border-[#2E7BFF]/35 bg-[#0F1D2E] px-4 py-2.5 text-[11px] font-semibold tracking-wide text-[#5496FF] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
      >
        {actionLabel}
      </button>
    </div>
  );
}

export function AlertCard({ title, meta, children, level = 'MEDIUM' }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#13243A] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <RiskBadge level={level} label={title} />
        {meta && <span className="text-[10px] text-[#9DB0CE]">{meta}</span>}
      </div>
      <div className="text-xs text-[#F4F7FC]">{children}</div>
    </div>
  );
}

export function FamilyMemberCard({ name, relationship, role, isOnline }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#13243A] px-3.5 py-2.5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2E7BFF]/40 bg-[#0F1D2E] text-[11px] font-bold text-[#5496FF]">
          {name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="text-xs font-bold text-white">{name}</p>
          <p className="text-[10px] text-[#9DB0CE]">
            {relationship} • {role}
          </p>
        </div>
      </div>
      <span
        className={`h-2 w-2 rounded-full ${
          isOnline ? 'bg-[#22C55E]' : 'bg-[#9DB0CE]'
        }`}
      />
    </div>
  );
}

export function LoadingIndicator({ label = 'Processing...' }) {
  return (
    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5496FF]">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
