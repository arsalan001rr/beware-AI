import { ShieldCheck, Loader2 } from 'lucide-react';

export function BrandLogo({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left transition hover:opacity-90"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#AA88FF]/45 bg-[#111111] text-[#AA88FF]">
        <ShieldCheck className="h-4 w-4" />
      </div>
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DDDDDD]">
        PAUSE &amp; CHECK
      </span>
    </button>
  );
}

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#AA88FF] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-[#beA3FF] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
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
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#2A2A2A] bg-[#111111] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#DDDDDD] transition hover:border-[#AA88FF]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function RiskBadge({ level, label }) {
  const styles = {
    HIGH: 'border-[#FF5252]/50 bg-[#FF5252]/15 text-[#FF5252]',
    RED: 'border-[#FF5252]/50 bg-[#FF5252]/15 text-[#FF5252]',
    MEDIUM: 'border-[#F5B942]/50 bg-[#F5B942]/15 text-[#F5B942]',
    AMBER: 'border-[#F5B942]/50 bg-[#F5B942]/15 text-[#F5B942]',
    LOW: 'border-[#35D39A]/50 bg-[#35D39A]/15 text-[#35D39A]',
    GREEN: 'border-[#35D39A]/50 bg-[#35D39A]/15 text-[#35D39A]',
    GREY: 'border-[#8A8A8A]/40 bg-[#171717] text-[#8A8A8A]',
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
        styles[level] || styles.MEDIUM
      }`}
    >
      {label || level}
    </span>
  );
}

export function ToolCard({ code, title, description, actionLabel, icon: Icon, onClick }) {
  return (
    <div className="axon-card flex flex-col justify-between rounded-xl p-5">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A8A8A]">
            {code}
          </span>
          {Icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#111111] text-[#AA88FF]">
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#DDDDDD]">
          {title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#8A8A8A]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onClick}
        className="mt-5 w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#AA88FF] transition hover:border-[#AA88FF] hover:bg-[#AA88FF] hover:text-black"
      >
        {actionLabel}
      </button>
    </div>
  );
}

export function AlertCard({ title, meta, children, level = 'MEDIUM' }) {
  return (
    <div className="rounded-xl border border-[#2A2A2A] bg-[#171717] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <RiskBadge level={level} label={title} />
        {meta && <span className="text-[10px] text-[#8A8A8A]">{meta}</span>}
      </div>
      <div className="text-xs text-[#DDDDDD]">{children}</div>
    </div>
  );
}

export function FamilyMemberCard({ name, relationship, role, isOnline }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#2A2A2A] bg-[#171717] px-3.5 py-2.5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#AA88FF]/40 bg-[#111111] text-[11px] font-bold text-[#AA88FF]">
          {name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="text-xs font-bold text-[#DDDDDD]">{name}</p>
          <p className="text-[10px] text-[#8A8A8A]">
            {relationship} • {role}
          </p>
        </div>
      </div>
      <span
        className={`h-2 w-2 rounded-full ${
          isOnline ? 'bg-[#35D39A]' : 'bg-[#8A8A8A]'
        }`}
      />
    </div>
  );
}

export function LoadingIndicator({ label = 'Processing...' }) {
  return (
    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#AA88FF]">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
