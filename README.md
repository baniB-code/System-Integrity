# ZamboWorks

> Universal Online Service & Employment Portal for Zamboanga City, Philippines
> Built for IT 312 — Systems Integration & Architecture

ZamboWorks is a hyper-local two-sided marketplace connecting Zamboanga City job
seekers with employers across four broad sectors: **Digital & Creative**,
**Service Industry**, **Blue-Collar & Skilled Trades**, and **White-Collar & Admin**.

It ships with full authentication, multi-step onboarding, a public job board,
seeker dashboards, employer dashboards (with a job-post wizard, applicant
kanban, and hiring confirmation), an admin panel for moderation, plus real
transactional email and SMS notifications.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | **Next.js 14** (App Router) + **TypeScript** |
| Styling | **Tailwind CSS v3** + custom design tokens |
| UI primitives | shadcn-style components on **Radix UI** |
| Database / Auth / Storage | **Supabase** (Postgres + RLS) |
| Email | **Resend** |
| SMS | **Semaphore** (PH-local) |
| Hosting | **Vercel** |
| Forms / validation | **React Hook Form** + **Zod** |

---

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

Create a project at [supabase.com](https://supabase.com), then in the SQL editor
run the migrations in order:

```
supabase/migrations/0001_init.sql
supabase/migrations/0002_rls.sql
supabase/migrations/0003_triggers.sql
supabase/migrations/0004_storage.sql
supabase/migrations/0005_seed.sql
```

Or, with the Supabase CLI:

```bash
supabase link --project-ref <your-ref>
supabase db push
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
# Supabase (Settings → API)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Notifications
RESEND_API_KEY=             # https://resend.com
SEMAPHORE_API_KEY=          # https://semaphore.co
EMAIL_FROM=ZamboWorks <hello@yourdomain.com>
SEMAPHORE_SENDER_NAME=ZAMBOWRKS

# Internal
NOTIFICATIONS_INTERNAL_SECRET=any-long-random-string
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Create an admin user (one-time)

After signing up your first user via the UI, promote them to admin in the
Supabase SQL editor:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

Then sign in again — they'll be sent to `/dashboard/admin`.

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add every variable from `.env.example` as a Vercel environment variable
   (Production + Preview).
4. Set the build command to `next build` (auto-detected) and the framework to
   **Next.js**.
5. After the first deploy, in Supabase **Authentication → URL Configuration**,
   add your Vercel domain to "Site URL" and "Redirect URLs":
   - `https://your-app.vercel.app/auth/callback`

---

## Project structure

```
app/
  (auth)/             ─ login, signup (seeker/employer), forgot-password, …
  api/                ─ notifications dispatch, signed-file URLs
  auth/callback/      ─ Supabase email-confirmation redirect target
  dashboard/
    seeker/           ─ home, applications, profile, settings, inbox
    employer/         ─ home, jobs, post-wizard, applicants kanban, hiring, profile
    admin/            ─ home, users, job moderation, reports, settings
  jobs/               ─ public job board + job detail
  onboarding/         ─ seeker + employer multi-step setup
  page.tsx            ─ landing
components/
  ui/                 ─ Button, Card, Input, Dialog, … (shadcn-style)
  brand/              ─ Logo (with vinta-sail mark)
  layout/             ─ DashboardShell, public header/footer
  employer/           ─ PostJobWizard, ApplicantsBoard, JobActionsMenu
  jobs/               ─ JobCard, CategoryCard, ApplyBar, search/filter bars
lib/
  supabase/           ─ client.ts, server.ts, middleware.ts
  notifications/      ─ email.ts (Resend), sms.ts (Semaphore), dispatch.ts
  validators.ts       ─ all Zod schemas
  constants.ts        ─ job categories, types, barangays, statuses
  utils.ts            ─ cn, formatPHP, formatSalary, initials, timeAgo
  auth.ts             ─ requireProfile, getUnreadNotificationCount
supabase/migrations/  ─ schema, RLS, triggers, storage, seed
types/database.ts     ─ hand-authored DB types
```

---

## Key features mapped to the spec

| Spec section | Implementation |
| --- | --- |
| 1.3.1 Job categories | `lib/constants.ts` + enums in `0001_init.sql` |
| 1.3.2 Job seeker registration & onboarding | `app/(auth)/signup/seeker` + `app/onboarding/seeker` |
| 1.3.2 Employer registration & verification | `app/(auth)/signup/employer` + onboarding + admin verify |
| 1.3.3 Application kanban / status pipeline | `app/dashboard/employer/jobs/[id]/applicants` + `applications.status` enum |
| 1.3.3 Hiring confirmation + proof of payment | `HiringConfirmationDialog` writes `transactions` row + uploads to `proof-of-payment` bucket |
| 1.3.4 Notifications (email + SMS) | `lib/notifications/{email,sms,dispatch}.ts`; DB trigger inserts `notifications` row |
| 1.3.5 Reviews & ratings | `reviews` table + `app/dashboard/employer/reviews` |
| 1.3.6 Reports / abuse | `reports` table + `app/dashboard/admin/reports` |
| Admin panel | `app/dashboard/admin/*` |
| Hyper-local (Zamboanga only) | `ZAMBOANGA_BARANGAYS` enforced via Zod + DB |

---

## Notification flow

1. A trigger (`handle_application_change` in `0003_triggers.sql`) inserts a row
   into `notifications` with the appropriate `channels` array.
2. The trigger emits a `NOTIFY pgrst` event, OR your application can directly
   POST to `/api/notifications/dispatch` with the notification id and the
   `NOTIFICATIONS_INTERNAL_SECRET` header.
3. `lib/notifications/dispatch.ts` checks the user's per-channel preferences
   (`profiles.email_notifications`, `sms_notifications`), then fans out to
   Resend (email) and/or Semaphore (SMS).
4. The user always sees the notification in-app via the bell in their
   dashboard.

To wire an outbound webhook from Supabase to the dispatcher, add a Database
Webhook (Settings → Database → Webhooks) pointing at:

```
https://<your-domain>/api/notifications/dispatch
```

…with the header `x-internal-secret: <NOTIFICATIONS_INTERNAL_SECRET>`.

---

## Storage buckets

| Bucket | Public? | Used for |
| --- | --- | --- |
| `avatars` | yes (read) | Profile photos |
| `company-logos` | yes (read) | Employer logos |
| `resumes` | no | Seeker resumes (signed URLs via `/api/files/resume`) |
| `business-permits` | no | Employer verification docs |
| `proof-of-payment` | no | Hiring receipts / contracts |

RLS policies are in `supabase/migrations/0004_storage.sql`.

---

## Scripts

```bash
npm run dev         # local dev server
npm run build       # production build
npm run start       # serve the production build
npm run lint        # next lint
npm run typecheck   # tsc --noEmit
```

---

## License

This project is for academic purposes (IT 312 — Systems Integration). All
trademarks (Zamboanga City, etc.) belong to their respective owners.
