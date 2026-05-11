-- ──────────────────────────────────────────────────────────────────────────
-- ZamboWorks · 0004 — Storage buckets
-- ──────────────────────────────────────────────────────────────────────────
-- avatars            — public, per-user folder
-- resumes            — private, seeker-only access + employer access when applied
-- business-permits   — private, employer + admin only
-- proof-of-payment   — private, transaction parties + admin only
-- company-logos      — public
-- ──────────────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('resumes', 'resumes', false),
  ('business-permits', 'business-permits', false),
  ('proof-of-payment', 'proof-of-payment', false),
  ('company-logos', 'company-logos', true)
on conflict (id) do nothing;

-- ── avatars ──────────────────────────────────────────────────────────────
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "avatars_self_write" on storage.objects;
create policy "avatars_self_write" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_self_update" on storage.objects;
create policy "avatars_self_update" on storage.objects
  for update using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_self_delete" on storage.objects;
create policy "avatars_self_delete" on storage.objects
  for delete using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── company-logos ────────────────────────────────────────────────────────
drop policy if exists "logos_public_read" on storage.objects;
create policy "logos_public_read" on storage.objects
  for select using (bucket_id = 'company-logos');

drop policy if exists "logos_self_write" on storage.objects;
create policy "logos_self_write" on storage.objects
  for all using (
    bucket_id = 'company-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'company-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── resumes ──────────────────────────────────────────────────────────────
-- Seeker can write/read their own; employer can read when there is an application.
drop policy if exists "resumes_self_write" on storage.objects;
create policy "resumes_self_write" on storage.objects
  for all using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "resumes_employer_read" on storage.objects;
create policy "resumes_employer_read" on storage.objects
  for select using (
    bucket_id = 'resumes'
    and exists (
      select 1 from public.applications a
      where a.seeker_id::text = (storage.foldername(name))[1]
        and a.employer_id = auth.uid()
    )
  );

-- ── business-permits ─────────────────────────────────────────────────────
drop policy if exists "permits_self_all" on storage.objects;
create policy "permits_self_all" on storage.objects
  for all using (
    bucket_id = 'business-permits'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'business-permits'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "permits_admin_read" on storage.objects;
create policy "permits_admin_read" on storage.objects
  for select using (bucket_id = 'business-permits' and public.is_admin());

-- ── proof-of-payment ─────────────────────────────────────────────────────
drop policy if exists "pop_employer_write" on storage.objects;
create policy "pop_employer_write" on storage.objects
  for all using (
    bucket_id = 'proof-of-payment'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'proof-of-payment'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "pop_parties_read" on storage.objects;
create policy "pop_parties_read" on storage.objects
  for select using (
    bucket_id = 'proof-of-payment'
    and exists (
      select 1 from public.transactions t
      where t.proof_url like '%' || storage.objects.name || '%'
        and (t.employer_id = auth.uid() or t.seeker_id = auth.uid())
    )
  );

drop policy if exists "pop_admin_read" on storage.objects;
create policy "pop_admin_read" on storage.objects
  for select using (bucket_id = 'proof-of-payment' and public.is_admin());
