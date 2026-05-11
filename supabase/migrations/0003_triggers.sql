-- ──────────────────────────────────────────────────────────────────────────
-- ZamboWorks · 0003 — Auth + business-logic triggers
-- ──────────────────────────────────────────────────────────────────────────
-- - handle_new_user(): mirrors auth.users → public.profiles + role-specific row.
-- - application status events + notifications.
-- - bump job.views safely.
-- ──────────────────────────────────────────────────────────────────────────

-- ── New user → profile row ────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_role public.user_role := coalesce((meta->>'role')::public.user_role, 'seeker');
  v_name text := coalesce(meta->>'full_name', split_part(new.email, '@', 1));
  v_phone text := meta->>'phone';
  v_barangay text := meta->>'barangay';
  v_company text := meta->>'company_name';
begin
  -- 1) Base profile
  insert into public.profiles (id, role, full_name, email, phone, barangay)
  values (new.id, v_role, v_name, new.email, v_phone, v_barangay)
  on conflict (id) do nothing;

  -- 2) Role-specific child row
  if v_role = 'seeker' then
    insert into public.seeker_profiles (id) values (new.id)
    on conflict (id) do nothing;
  elsif v_role = 'employer' then
    insert into public.employer_profiles (id, company_name)
    values (new.id, coalesce(v_company, v_name))
    on conflict (id) do nothing;
  end if;

  -- 3) Welcome notification
  insert into public.notifications (user_id, type, title, body, link, channels)
  values (
    new.id,
    'welcome',
    'Welcome to ZamboWorks!',
    case
      when v_role = 'employer' then 'Complete your employer profile to start posting jobs.'
      else 'Complete your profile to start applying for jobs in Zamboanga City.'
    end,
    case when v_role = 'employer' then '/onboarding/employer' else '/onboarding/seeker' end,
    array['in_app']
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Application status change → event row + notifications ────────────────
create or replace function public.handle_application_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_job_title text;
  v_seeker_name text;
  v_employer_name text;
begin
  -- INSERT: new application
  if tg_op = 'INSERT' then
    insert into public.application_events (application_id, actor_id, to_status, note)
    values (new.id, new.seeker_id, 'pending', 'Application submitted');

    select j.title, sp.full_name, ep.full_name
      into v_job_title, v_seeker_name, v_employer_name
    from public.jobs j
    left join public.profiles sp on sp.id = new.seeker_id
    left join public.profiles ep on ep.id = new.employer_id
    where j.id = new.job_id;

    -- Notify employer (in-app immediately; SMS+Email handled by the app webhook)
    insert into public.notifications (user_id, type, title, body, link, channels, metadata)
    values (
      new.employer_id,
      'application.received',
      'New applicant: ' || coalesce(v_job_title, 'your job'),
      coalesce(v_seeker_name, 'A candidate') || ' just applied.',
      '/dashboard/employer/jobs/' || new.job_id || '/applicants',
      array['in_app', 'email', 'sms'],
      jsonb_build_object('application_id', new.id, 'job_id', new.job_id, 'seeker_id', new.seeker_id)
    );

    -- Confirmation to seeker
    insert into public.notifications (user_id, type, title, body, link, channels, metadata)
    values (
      new.seeker_id,
      'application.submitted',
      'Application sent',
      'Your application for "' || coalesce(v_job_title, 'a job') || '" was submitted.',
      '/dashboard/seeker/applications/' || new.id,
      array['in_app'],
      jsonb_build_object('application_id', new.id, 'job_id', new.job_id)
    );

    return new;
  end if;

  -- UPDATE with status change
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.application_events (application_id, actor_id, from_status, to_status, note)
    values (new.id, auth.uid(), old.status, new.status, new.status_note);

    select j.title into v_job_title from public.jobs j where j.id = new.job_id;

    -- Notify seeker of status change (Email channel per docx)
    insert into public.notifications (user_id, type, title, body, link, channels, metadata)
    values (
      new.seeker_id,
      'application.status_changed',
      case new.status
        when 'reviewed' then 'Your application was reviewed'
        when 'shortlisted' then 'You were shortlisted!'
        when 'hired' then 'Congratulations — you were hired!'
        when 'rejected' then 'Application update'
        else 'Application status updated'
      end,
      'Status for "' || coalesce(v_job_title, 'your application') || '" is now ' || new.status || '.',
      '/dashboard/seeker/applications/' || new.id,
      array['in_app', 'email'],
      jsonb_build_object(
        'application_id', new.id,
        'job_id', new.job_id,
        'from', old.status,
        'to', new.status
      )
    );

    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_application_changes on public.applications;
create trigger trg_application_changes
  after insert or update on public.applications
  for each row execute function public.handle_application_change();

-- ── Safe view-bump (called by app server when job detail is rendered) ────
create or replace function public.increment_job_views(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.jobs set views = views + 1 where id = p_job_id;
end;
$$;

grant execute on function public.increment_job_views(uuid) to anon, authenticated;
