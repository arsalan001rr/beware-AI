import { Loader2 } from 'lucide-react';

export function BewareAiMark({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#0B1325"
        stroke="rgba(84, 150, 255, 0.38)"
        strokeWidth="2"
      />
      <path
        d="M32 10L14 17.5V31C14 42.6 21.7 51.3 32 54.5C42.3 51.3 50 42.6 50 31V17.5L32 10Z"
        fill="#111C33"
        stroke="#2E7BFF"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 21L35 28L42 31L35 34L32 41L29 34L22 31L29 28L32 21Z"
        fill="#FFFFFF"
      />
      <circle cx="47" cy="15" r="3.5" fill="#FF4D4F" />
    </svg>
  );
}

export function BrandLogo({ onClick, subtitle = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-3 text-left transition hover:opacity-90"
    >
      <BewareAiMark className="h-9 w-9 shrink-0" />
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-extrabold tracking-[0.14em] text-white">
            BEWARE
          </span>
          <span className="rounded bg-[#2E7BFF]/20 px-1.5 py-0.5 text-[10px] font-bold tracking-[0.18em] text-[#5496FF]">
            AI
          </span>
        </div>
        {subtitle && (
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#9DB0CE]">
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
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#2E7BFF] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-lg shadow-[#2E7BFF]/25 transition hover:bg-[#5496FF] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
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
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111C33] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F7FC] transition hover:border-[#5496FF]/60 hover:bg-[#162340] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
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
    GREY: 'border-slate-500/40 bg-[#111C33] text-[#9DB0CE]',
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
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
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2E7BFF]/30 bg-[#0B1325] text-[#5496FF]">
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
        className="mt-6 w-full rounded-lg border border-[#2E7BFF]/35 bg-[#0B1325] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5496FF] transition hover:border-[#2E7BFF] hover:bg-[#2E7BFF] hover:text-white"
      >
        {actionLabel}
      </button>
    </div>
  );
}

export function AlertCard({ title, meta, children, level = 'MEDIUM' }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111C33] p-4">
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
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111C33] px-3.5 py-2.5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2E7BFF]/40 bg-[#0B1325] text-[11px] font-bold text-[#5496FF]">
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
