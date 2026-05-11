-- ──────────────────────────────────────────────────────────────────────────
-- ZamboWorks · 0005 — Seed system_settings + helpful defaults
-- ──────────────────────────────────────────────────────────────────────────
-- Run this AFTER migrations 0001-0004 are applied.
-- Seed users + jobs are created via the app once Supabase Auth is configured.
-- ──────────────────────────────────────────────────────────────────────────

insert into public.system_settings (key, value) values
  ('notifications.sms_provider',
    jsonb_build_object('provider', 'semaphore', 'enabled', true, 'fallback_to_email', true)),
  ('notifications.email_provider',
    jsonb_build_object('provider', 'resend', 'enabled', true)),
  ('public.branding',
    jsonb_build_object('app_name', 'ZamboWorks', 'tagline', 'Hire and get hired in Zamboanga City'))
on conflict (key) do nothing;
