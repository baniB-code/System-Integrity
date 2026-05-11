-- ──────────────────────────────────────────────────────────────────────────
-- ZamboWorks · 0001 — Initial schema
-- ──────────────────────────────────────────────────────────────────────────
-- Run order: 0001_init → 0002_rls → 0003_triggers → 0004_storage → 0005_seed
--
-- Apply via the Supabase SQL editor, or:
--   supabase db push
-- ──────────────────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

-- Enums --------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('seeker', 'employer', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.job_category as enum ('digital', 'service', 'blue_collar', 'white_collar');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.job_type as enum ('full_time', 'part_time', 'contract', 'gig');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.salary_period as enum ('hour', 'day', 'week', 'month', 'project');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.job_status as enum ('draft', 'pending_review', 'open', 'closed', 'filled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.application_status as enum (
    'pending', 'reviewed', 'shortlisted', 'hired', 'rejected'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.transaction_type as enum ('proof_of_payment', 'hiring_confirmation');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
exception when duplicate_object then null; end $$;

-- profiles -----------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'seeker',
  full_name text not null,
  email text not null unique,
  phone text,
  avatar_url text,
  barangay text,
  bio text,
  is_verified boolean not null default false,
  is_suspended boolean not null default false,
  email_notifications boolean not null default true,
  sms_notifications boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- seeker_profiles ----------------------------------------------------------
create table if not exists public.seeker_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  headline text,
  skills text[] not null default '{}',
  experience text,
  education text,
  resume_url text,
  portfolio_url text,
  preferred_categories public.job_category[] not null default '{}',
  preferred_job_types public.job_type[] not null default '{}',
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- employer_profiles --------------------------------------------------------
create table if not exists public.employer_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  company_name text not null,
  company_description text,
  company_logo_url text,
  business_permit_url text,
  website text,
  industry text,
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- jobs ---------------------------------------------------------------------
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null,
  requirements text,
  category public.job_category not null,
  subcategory text,
  job_type public.job_type not null,
  location text not null default 'Zamboanga City',
  barangay text,
  is_remote boolean not null default false,
  salary_min numeric(12, 2),
  salary_max numeric(12, 2),
  salary_period public.salary_period,
  status public.job_status not null default 'open',
  is_featured boolean not null default false,
  is_urgent boolean not null default false,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz,
  constraint salary_range_check check (
    salary_min is null or salary_max is null or salary_min <= salary_max
  )
);

create index if not exists jobs_status_idx on public.jobs (status);
create index if not exists jobs_category_idx on public.jobs (category);
create index if not exists jobs_barangay_idx on public.jobs (barangay);
create index if not exists jobs_employer_idx on public.jobs (employer_id);
create index if not exists jobs_created_idx on public.jobs (created_at desc);

-- applications -------------------------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  seeker_id uuid not null references public.profiles (id) on delete cascade,
  employer_id uuid not null references public.profiles (id) on delete cascade,
  cover_letter text,
  resume_url text,
  status public.application_status not null default 'pending',
  status_note text,
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, seeker_id)
);

create index if not exists applications_seeker_idx on public.applications (seeker_id);
create index if not exists applications_employer_idx on public.applications (employer_id);
create index if not exists applications_job_idx on public.applications (job_id);
create index if not exists applications_status_idx on public.applications (status);

-- application_events (audit trail) ----------------------------------------
create table if not exists public.application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  from_status public.application_status,
  to_status public.application_status not null,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists application_events_app_idx on public.application_events (application_id);

-- reviews ------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  job_id uuid references public.jobs (id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (reviewer_id, reviewee_id, job_id)
);

create index if not exists reviews_reviewee_idx on public.reviews (reviewee_id);

-- transactions (proof of payment / hiring confirmation) ------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  application_id uuid references public.applications (id) on delete set null,
  employer_id uuid not null references public.profiles (id) on delete cascade,
  seeker_id uuid not null references public.profiles (id) on delete cascade,
  type public.transaction_type not null,
  amount numeric(12, 2),
  proof_url text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists transactions_job_idx on public.transactions (job_id);
create index if not exists transactions_employer_idx on public.transactions (employer_id);
create index if not exists transactions_seeker_idx on public.transactions (seeker_id);

-- notifications (in-app inbox) --------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  channels text[] not null default '{in_app}',
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications (user_id, is_read);
create index if not exists notifications_created_idx on public.notifications (created_at desc);

-- reports (admin dispute queue) -------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  subject_type text not null, -- 'user' | 'job' | 'application'
  subject_id uuid not null,
  reason text not null,
  details text,
  status public.report_status not null default 'open',
  admin_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists reports_status_idx on public.reports (status);

-- system_settings (admin-controlled) --------------------------------------
create table if not exists public.system_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- updated_at triggers ------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$ begin
  create trigger trg_profiles_updated before update on public.profiles
    for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_seeker_profiles_updated before update on public.seeker_profiles
    for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_employer_profiles_updated before update on public.employer_profiles
    for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_jobs_updated before update on public.jobs
    for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_applications_updated before update on public.applications
    for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

-- Helper: is_admin() ------------------------------------------------------
create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role = 'admin' and is_suspended = false
  );
$$;
