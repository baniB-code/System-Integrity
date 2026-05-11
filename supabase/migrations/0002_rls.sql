-- ──────────────────────────────────────────────────────────────────────────
-- ZamboWorks · 0002 — Row Level Security policies
-- ──────────────────────────────────────────────────────────────────────────
-- Enable RLS on every public table and define least-privilege policies.
-- Admins (is_admin()) always bypass via explicit ALL policies.
-- ──────────────────────────────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.seeker_profiles enable row level security;
alter table public.employer_profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.application_events enable row level security;
alter table public.reviews enable row level security;
alter table public.transactions enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.system_settings enable row level security;

-- ── profiles ──────────────────────────────────────────────────────────────
-- Public can read non-suspended profiles (needed for job-board employer names).
drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read" on public.profiles
  for select using (is_suspended = false);

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ── seeker_profiles ───────────────────────────────────────────────────────
drop policy if exists "seeker_profiles_public_read" on public.seeker_profiles;
create policy "seeker_profiles_public_read" on public.seeker_profiles
  for select using (true);

drop policy if exists "seeker_profiles_self_write" on public.seeker_profiles;
create policy "seeker_profiles_self_write" on public.seeker_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "seeker_profiles_admin_all" on public.seeker_profiles;
create policy "seeker_profiles_admin_all" on public.seeker_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ── employer_profiles ─────────────────────────────────────────────────────
drop policy if exists "employer_profiles_public_read" on public.employer_profiles;
create policy "employer_profiles_public_read" on public.employer_profiles
  for select using (true);

drop policy if exists "employer_profiles_self_write" on public.employer_profiles;
create policy "employer_profiles_self_write" on public.employer_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "employer_profiles_admin_all" on public.employer_profiles;
create policy "employer_profiles_admin_all" on public.employer_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ── jobs ──────────────────────────────────────────────────────────────────
-- Anyone (even unauthed) can browse open jobs.
drop policy if exists "jobs_public_read_open" on public.jobs;
create policy "jobs_public_read_open" on public.jobs
  for select using (status in ('open', 'closed', 'filled'));

-- Employer can read all their own jobs (incl. drafts/pending).
drop policy if exists "jobs_owner_read" on public.jobs;
create policy "jobs_owner_read" on public.jobs
  for select using (auth.uid() = employer_id);

-- Employer can insert/update/delete their own jobs.
drop policy if exists "jobs_owner_write" on public.jobs;
create policy "jobs_owner_write" on public.jobs
  for insert with check (
    auth.uid() = employer_id
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'employer')
  );

drop policy if exists "jobs_owner_update" on public.jobs;
create policy "jobs_owner_update" on public.jobs
  for update using (auth.uid() = employer_id) with check (auth.uid() = employer_id);

drop policy if exists "jobs_owner_delete" on public.jobs;
create policy "jobs_owner_delete" on public.jobs
  for delete using (auth.uid() = employer_id);

drop policy if exists "jobs_admin_all" on public.jobs;
create policy "jobs_admin_all" on public.jobs
  for all using (public.is_admin()) with check (public.is_admin());

-- ── applications ──────────────────────────────────────────────────────────
drop policy if exists "applications_seeker_read" on public.applications;
create policy "applications_seeker_read" on public.applications
  for select using (auth.uid() = seeker_id);

drop policy if exists "applications_employer_read" on public.applications;
create policy "applications_employer_read" on public.applications
  for select using (auth.uid() = employer_id);

-- Only verified seekers may apply (the docx requires email verification first).
drop policy if exists "applications_seeker_insert" on public.applications;
create policy "applications_seeker_insert" on public.applications
  for insert with check (
    auth.uid() = seeker_id
    and exists (
      select 1 from public.profiles p
      join auth.users u on u.id = p.id
      where p.id = auth.uid()
        and p.role = 'seeker'
        and p.is_suspended = false
        and u.email_confirmed_at is not null
    )
  );

-- Seeker can withdraw (delete) own pending application.
drop policy if exists "applications_seeker_withdraw" on public.applications;
create policy "applications_seeker_withdraw" on public.applications
  for delete using (auth.uid() = seeker_id and status = 'pending');

-- Employer can update the status / status_note of applications to their jobs.
drop policy if exists "applications_employer_update" on public.applications;
create policy "applications_employer_update" on public.applications
  for update using (auth.uid() = employer_id) with check (auth.uid() = employer_id);

drop policy if exists "applications_admin_all" on public.applications;
create policy "applications_admin_all" on public.applications
  for all using (public.is_admin()) with check (public.is_admin());

-- ── application_events ────────────────────────────────────────────────────
drop policy if exists "events_participants_read" on public.application_events;
create policy "events_participants_read" on public.application_events
  for select using (
    exists (
      select 1 from public.applications a
      where a.id = application_events.application_id
        and (a.seeker_id = auth.uid() or a.employer_id = auth.uid())
    )
  );

-- Events are written by triggers (security definer); no direct user inserts.
drop policy if exists "events_admin_all" on public.application_events;
create policy "events_admin_all" on public.application_events
  for all using (public.is_admin()) with check (public.is_admin());

-- ── reviews ───────────────────────────────────────────────────────────────
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select using (true);

-- Only the parties involved in a hired application may review each other.
drop policy if exists "reviews_insert" on public.reviews;
create policy "reviews_insert" on public.reviews
  for insert with check (
    auth.uid() = reviewer_id
    and exists (
      select 1 from public.applications a
      where a.job_id = reviews.job_id
        and a.status = 'hired'
        and ((a.seeker_id = auth.uid() and a.employer_id = reviewee_id)
          or (a.employer_id = auth.uid() and a.seeker_id = reviewee_id))
    )
  );

drop policy if exists "reviews_self_update" on public.reviews;
create policy "reviews_self_update" on public.reviews
  for update using (auth.uid() = reviewer_id) with check (auth.uid() = reviewer_id);

drop policy if exists "reviews_admin_all" on public.reviews;
create policy "reviews_admin_all" on public.reviews
  for all using (public.is_admin()) with check (public.is_admin());

-- ── transactions ──────────────────────────────────────────────────────────
drop policy if exists "transactions_participants_read" on public.transactions;
create policy "transactions_participants_read" on public.transactions
  for select using (auth.uid() in (employer_id, seeker_id));

drop policy if exists "transactions_employer_insert" on public.transactions;
create policy "transactions_employer_insert" on public.transactions
  for insert with check (auth.uid() = employer_id);

drop policy if exists "transactions_admin_all" on public.transactions;
create policy "transactions_admin_all" on public.transactions
  for all using (public.is_admin()) with check (public.is_admin());

-- ── notifications ─────────────────────────────────────────────────────────
drop policy if exists "notifications_self_read" on public.notifications;
create policy "notifications_self_read" on public.notifications
  for select using (auth.uid() = user_id);

drop policy if exists "notifications_self_update" on public.notifications;
create policy "notifications_self_update" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "notifications_admin_all" on public.notifications;
create policy "notifications_admin_all" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- ── reports ───────────────────────────────────────────────────────────────
drop policy if exists "reports_reporter_read" on public.reports;
create policy "reports_reporter_read" on public.reports
  for select using (auth.uid() = reporter_id);

drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports
  for insert with check (auth.uid() = reporter_id);

drop policy if exists "reports_admin_all" on public.reports;
create policy "reports_admin_all" on public.reports
  for all using (public.is_admin()) with check (public.is_admin());

-- ── system_settings ───────────────────────────────────────────────────────
drop policy if exists "settings_admin_all" on public.system_settings;
create policy "settings_admin_all" on public.system_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Some settings (e.g. branding) are public-read.
drop policy if exists "settings_public_read" on public.system_settings;
create policy "settings_public_read" on public.system_settings
  for select using (key like 'public.%');
