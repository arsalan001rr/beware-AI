-- BEWARE AI — Initial PostgreSQL Schema & Row Level Security Migration
-- Run via Supabase SQL Editor or Supabase CLI (`supabase db push`)

create extension if not exists pgcrypto;

-- 1. Scam Alerts
create table if not exists public.scam_alerts (
  id text primary key,
  title text not null,
  severity text not null check (severity in ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
  category text not null,
  summary text not null,
  active boolean not null default true,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_scam_alerts_active_published
  on public.scam_alerts (active, published_at desc);

-- 2. Educational Awareness Guides
create table if not exists public.awareness_guides (
  id text primary key,
  slug text unique not null,
  title text not null,
  risk_tag text not null check (risk_tag in ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
  summary text not null,
  red_flags jsonb not null default '[]'::jsonb,
  prevention jsonb not null default '[]'::jsonb,
  if_targeted text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_awareness_guides_slug
  on public.awareness_guides (slug);

-- 3. Moderated User Reports (never stores plaintext bank account numbers)
create table if not exists public.user_reports (
  id text primary key,
  identifier_type text not null check (identifier_type in ('upi', 'bank', 'phone', 'url')),
  normalized_identifier text not null,
  display_identifier text not null,
  identifier_hash text,
  category text not null,
  summary text not null,
  status text not null default 'REPORTED_UNCONFIRMED'
    check (status in ('REPORTED_UNCONFIRMED', 'CONFIRMED_SCAM', 'DISMISSED')),
  report_count integer not null default 1,
  created_at timestamptz not null default now(),
  last_reported_at timestamptz not null default now()
);

create index if not exists idx_user_reports_type_norm
  on public.user_reports (identifier_type, normalized_identifier);

create index if not exists idx_user_reports_hash
  on public.user_reports (identifier_type, identifier_hash)
  where identifier_hash is not null;

-- 4. User Feedback
create table if not exists public.user_feedback (
  id text primary key,
  name text not null default 'Anonymous User',
  topic text not null default 'General Feedback',
  message text not null,
  status text not null default 'NEW' check (status in ('NEW', 'REVIEWED')),
  created_at timestamptz not null default now()
);

create index if not exists idx_user_feedback_status_created
  on public.user_feedback (status, created_at desc);

-- 5. Family Groups & Safe Verification Settings
create table if not exists public.family_groups (
  id text primary key,
  name text not null,
  invite_code text unique not null,
  state_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.family_members (
  id text primary key,
  group_id text references public.family_groups(id) on delete set null,
  name text not null,
  email text unique not null,
  password_hash text not null,
  relationship text not null default 'Family Member',
  role text not null default 'Member',
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_family_members_group
  on public.family_members (group_id);

-- Stores non-secret household verification preferences (never stores actual family passphrases or PINs)
create table if not exists public.family_verification_settings (
  group_id text primary key references public.family_groups(id) on delete cascade,
  require_callback_verification boolean not null default true,
  passphrase_hint_enabled boolean not null default true,
  voice_clone_warning_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 6. Admin Accounts, Audit Logs & Replay Protection
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  role text not null default 'ADMIN' check (role in ('ADMIN', 'MODERATOR')),
  active boolean not null default true,
  last_login_at timestamptz
);

create table if not exists public.audit_logs (
  id text primary key,
  actor text not null,
  role text not null default 'ADMIN',
  action text not null,
  target text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created
  on public.audit_logs (created_at desc);

create table if not exists public.revoked_tokens (
  jti text primary key,
  expires_at timestamptz not null
);

-- 7. Shared Serverless Rate Limiter
create table if not exists public.rate_limits (
  bucket_key text primary key,
  hit_count integer not null default 1,
  reset_at timestamptz not null
);

create index if not exists idx_rate_limits_reset
  on public.rate_limits (reset_at);

create or replace function public.check_rate_limit(
  p_key text,
  p_max integer,
  p_window_ms integer
) returns table(allowed boolean, remaining integer, retry_after_seconds integer)
language plpgsql
security definer
as $$
declare
  v_now timestamptz := now();
  v_count integer;
  v_reset timestamptz;
begin
  insert into public.rate_limits (bucket_key, hit_count, reset_at)
  values (p_key, 1, v_now + (p_window_ms || ' milliseconds')::interval)
  on conflict (bucket_key) do update
  set
    hit_count = case
      when public.rate_limits.reset_at <= v_now then 1
      else public.rate_limits.hit_count + 1
    end,
    reset_at = case
      when public.rate_limits.reset_at <= v_now then v_now + (p_window_ms || ' milliseconds')::interval
      else public.rate_limits.reset_at
    end
  returning hit_count, reset_at into v_count, v_reset;

  if v_count > p_max then
    allowed := false;
    remaining := 0;
    retry_after_seconds := greatest(1, ceil(extract(epoch from (v_reset - v_now)))::integer);
  else
    allowed := true;
    remaining := greatest(0, p_max - v_count);
    retry_after_seconds := 0;
  end if;
  return next;
end;
$$;

-- Strict Row Level Security (RLS)
alter table public.scam_alerts enable row level security;
alter table public.awareness_guides enable row level security;
alter table public.user_reports enable row level security;
alter table public.user_feedback enable row level security;
alter table public.family_groups enable row level security;
alter table public.family_members enable row level security;
alter table public.family_verification_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.audit_logs enable row level security;
alter table public.revoked_tokens enable row level security;
alter table public.rate_limits enable row level security;

-- Public read-only access ONLY to active public educational content & alerts
drop policy if exists "Public read active scam alerts" on public.scam_alerts;
create policy "Public read active scam alerts"
  on public.scam_alerts for select
  using (active = true);

drop policy if exists "Public read awareness guides" on public.awareness_guides;
create policy "Public read awareness guides"
  on public.awareness_guides for select
  using (true);

-- Sensitive tables: only server-side service_role key has access (no anon/public policies)
drop policy if exists "Service role full access user_reports" on public.user_reports;
create policy "Service role full access user_reports"
  on public.user_reports for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access user_feedback" on public.user_feedback;
create policy "Service role full access user_feedback"
  on public.user_feedback for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access family_groups" on public.family_groups;
create policy "Service role full access family_groups"
  on public.family_groups for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access family_members" on public.family_members;
create policy "Service role full access family_members"
  on public.family_members for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access family_verification_settings" on public.family_verification_settings;
create policy "Service role full access family_verification_settings"
  on public.family_verification_settings for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access admin_users" on public.admin_users;
create policy "Service role full access admin_users"
  on public.admin_users for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access audit_logs" on public.audit_logs;
create policy "Service role full access audit_logs"
  on public.audit_logs for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access revoked_tokens" on public.revoked_tokens;
create policy "Service role full access revoked_tokens"
  on public.revoked_tokens for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Service role full access rate_limits" on public.rate_limits;
create policy "Service role full access rate_limits"
  on public.rate_limits for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
