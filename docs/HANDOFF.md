# HANDOFF — VMMC TB DOTS Health Management System

**Purpose of this file:** a snapshot of *where things stand right now*, for the team picking this up cold or resuming after a break. Unlike its sibling docs in this folder, this file is expected to go stale — treat it as a checkpoint, not permanent documentation. Update it (or just rewrite it) the next time there's a meaningful state change worth handing off. (This should happen automatically — see §9.)

Last updated: 2026-12-08.

---

## 1 · What this is

A capstone project: a TB DOTS (Directly Observed Treatment, Short-course) pulmonary compliance tracking system for a hospital. Two independent repos — `vmmc backend` (NestJS + Supabase) and `vmmc frontend` (Next.js) — talking over a REST API, no shared code, no monorepo tooling.

**Read [`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md) first** if you want to actually understand the system. This file is only about current status and how to get moving.

## 2 · Current status: implementation complete in parts; live verification and requested follow-ups remain

The original 12-phase build plan has substantial implementation. Local Supabase credentials are configured, but the hosted database has not been queried and no deployment target is available. Several live-verification claims in historical notes have not been re-run here. Follow-up code and mocked/unit checks are recorded below; do not treat them as proof of hosted-database, real-device, or deployment behavior. The remaining requested work is listed in §6.

**2026-12-08 — Activity Data Log CSV:** Profile can download the complete paged activity log as a UTF-8 CSV on desktop and in the mobile Activity Logs modal. Spreadsheet formula-like values are neutralized before quoting. Frontend Vitest passes 25 tests and TypeScript `--noEmit` passes.

**2026-12-08 — Mandatory email sign-in verification:** every role now needs a 6-digit email code after password validation. The password endpoint returns only a short-lived challenge; the Supabase bearer token is released after OTP verification, and `SupabaseAuthGuard` requires a matching server-side verified-session row. Apply `vmmc backend/supabase/migrations/20261208000003_email_login_mfa.sql` before running the updated API against Supabase. Configure SMTP for real delivery; without SMTP, the development fallback logs the code only outside production, while production email delivery fails closed. In-progress challenges are held in memory and are lost on backend restart.

**2026-12-07 — Phase 1 security pass:** backend `nodemailer` was upgraded to `10.6.4`, backend/ frontend lockfiles were refreshed, and both production dependency audits now report **0 vulnerabilities**. Backend build passed, frontend type-check passed, backend Jest passed (51 tests), and frontend Vitest passed (19 tests). The combined app smoke pass was blocked because this workspace has no backend `SUPABASE_URL`/Supabase environment configuration.

**2026-12-07 — Phase 2 nightly-scan safety:** all backend cycle-year, current-date, overdue-dose, overdue-PEP, dashboard, and reports date paths now use the shared Manila-date helper. Scheduled and manual scans record success/failure, time, trigger, record count, event counts, and error text through `MonitoringService`; `GET /monitoring/status` lets the admin screen show the last scan. The compliance screen shows last-scan status. Added midnight-boundary and failed-scan unit tests. Backend Jest now passes 54 tests, frontend Vitest passes 19 tests, backend build passes, and frontend production build passes.

**2026-12-07 — Phase 3.2 quick wins:** routes now provide descriptive browser tab titles, the root layout wraps the app in Framer Motion's `reducedMotion="user"` mode, and the dashboard pending-staff ring shows its number immediately instead of waiting 1.1 seconds. Frontend production build and 19 Vitest tests pass.

**2026-12-07 — Phase 3.3 privacy trim:** plain staff no longer receive `urgentActiveActions`, `registryCompliance`, `reportsVerifiedToday`, `monthlyTrend`, or `pendingStaffCount` in the dashboard overview. Unit heads retain department aggregates. The mobile and desktop dashboards hide the unit-compliance, pending-X-ray, department-ring, and unit-head department tiles for plain staff. Backend build and 54 Jest tests pass; frontend production build and 19 Vitest tests pass.

**2026-12-08 — Dashboard UI E2E:** the plain-`STAFF` dashboard test now asserts a staff-visible registry card instead of the Unit Head-only urgent-actions card. All 11 UI E2E tests pass.

**2026-12-07 — Phase 3.4 traffic-light and actions:** compliance status includes a yellow `Due Soon` state for non-compliant records whose deadline is within 14 days. Verified staff/pending-action cards show a green check, and the staff dashboard offers `Submit Missing Document` only while an action is pending. Upload deep-links accept `?category=cxr` or `?category=genexpert` and show the selected category. Frontend production build and 19 Vitest tests pass.

**2026-12-07 — Phase 3.5 first-screen performance:** the staff hero padding was reduced for laptop-height screens, the VMMC seal was converted from a 129 KB PNG to a 34 KB WebP, and Poppins/Public Sans now load through Next's `next/font/google` self-hosting instead of the blocking Google CSS import. Frontend production build and 19 Vitest tests pass.

**2026-12-07 — Phase 3.6 polish:** the pending-staff progress ring has a grey track and ARIA progressbar values, while continuing to display the pending count. Tablet buttons receive 44 px minimum height, status-guide checklist labels wrap at 360 px, status-guide card titles use real `h2` markup, and the dashboard refreshes when the window gains focus or becomes visible. Frontend production build and 19 Vitest tests pass.

**2026-12-07 — Phase 3.7 navbar decisions:** the VMMC seal links to `/dashboard`; opening the notification bell marks the currently loaded notifications read in the UI and clears its unread badge; the role-line tooltip was intentionally not added; sidebar link hover color is handled by CSS. Icons and colors were otherwise left unchanged. Frontend production build and 19 Vitest tests pass.

**2026-12-07 — Phase 3.8 notification check:** the bell now has a backend `POST /me/notifications/read` endpoint and unread notifications are filtered with `status != READ` after marking read. The frontend uses a ref-backed exact-once guard, and a mocked Playwright Chromium test passed: one real bell opening produced one mark-read request and cleared the badge. Real Safari, real-phone, and real-notice verification remains blocked pending Computer Use and a live account/sign-in session.

**2026-12-08 — Follow-up requirements agreed:** true client-side E2EE; employee-consented per-record key sharing only with a verified physician and eligible scoped roles (same-department Unit Head, Admin, HR); a single user-held recovery backup and no server key escrow. Admins may designate a physician only after out-of-band VMMC credential verification, with the assignment audited. Physician clearance is an authenticated review record (reviewer identity, decision, timestamp, and audit trail); a physician signature image on the PDF is not required. These are policy decisions, not implemented features.

**2026-12-07 — Phase 6 exam-age decision:** exam dates older than six calendar months now show a warning in Upload and the admin Review Queue. Upload remains allowed for now (warning-only behavior); the API response includes `examAgeWarning` so future blocking can reuse the same rule. Backend 57 tests and frontend 22 tests pass; both builds pass.

**2026-12-07 — Phase 6 status wording:** the shared user-facing status set is `Cleared`, `Due Soon`, `Pending Review`, `Overdue`, and `Under Clinical Review`. Backend/internal enum values remain unchanged for compatibility. Upload review badges and compliance status-guide/badges use the shared wording. Frontend 24 tests and the production build pass.

**2026-12-07 — Phase 6 email confirmation:** `ADMIN` and `UNIT_HEAD` Account Settings email changes now require a 6-digit code sent to the proposed address and confirmed through `/me/profile/email/request` and `/me/profile/email/confirm`. Plain staff retain the existing profile email behavior. Pending codes expire after 10 minutes. Backend 57 tests and frontend 24 tests pass; both builds pass.

**2026-12-07 — Phase 7 duplicate-dose protection:** immunization creation now rejects the same employee, vaccine (case-insensitive), and dose number as a `409 Conflict`. A unique Supabase index also enforces the rule at the database level. Backend build passes and 59 unit tests pass.

**2026-12-07 — Phase 7 shared-password replacement:** new seeded Supabase auth accounts receive a random temporary password and a recovery/set-password link; `SEED_DEMO_PASSWORD` is no longer required for account creation. Login rejects `password123` and the configured seed password and directs the account to the Forgot Password flow. Backend build and 59 unit tests pass.

**2026-12-07 — Phase 7 OTP cleanup:** password-reset OTP rows are deleted when expired or consumed, expired rows are removed during verification, and stale rows are cleaned before issuing a new code.

**2026-12-07 — Phase 7 abuse limits and paging:** login, forgot-password, and OTP verification are limited to 5 requests per minute. Forgot-password requests have a 5-minute per-account cooldown. Shared paging helper uses 1000-row Supabase pages for compliance scans, PEP follow-ups, and immunization overdue scans. Backend build passes and 61 unit tests pass.

**2026-12-07 — Phase 8 silent-failure cleanup:** Compliance, Dashboard, Upload, Profile, and Layout now show visible load/action errors instead of silently swallowing API failures. Logout remains a deliberate best-effort network revoke. Frontend production build and 24 unit tests pass.

**2026-12-07 — Phase 8 unused routes:** removed the escalation resolve endpoint and standalone PEP/immunization/pre-employment controllers because no current frontend screen calls them. Their services remain available to the monitoring engine. Backend build and 61 unit tests pass.

**2026-12-07 — Phase 8 design leftovers:** removed `vmmc frontend/src/imports/`, which contained 24 unused Figma screenshots/specs totaling about 1.86 MB and had no source imports. Frontend build and 24 unit tests pass.

**2026-12-07 — Phase 8 stale seed data:** `vmmc backend/supabase/seed.sql` is now explicitly labeled demo-only so it is not mistaken for live department configuration. Real department replacements await a supplied department list.

**2026-12-08 — Phase 8 Profile split:** moved Profile state/API behavior into `src/lib/useProfileController.ts`, responsive layouts into `src/components/ProfileMobileView.tsx` and `src/components/ProfileDesktopView.tsx`, and the shared PIN/Devices/Data-Privacy/Account modal into `src/components/ProfileSharedModal.tsx`. `Profile.tsx` now composes these focused pieces; data types and the reusable toggle remain separately defined. Frontend type-check, build, and all 25 Vitest tests pass.

**2026-12-08 — Profile activity-list performance and layout:** Profile previously fetched and rendered every activity-log row on entry, animating the entire history and potentially stalling the main thread. The screen now loads and displays only the latest 4 rows from `GET /me/activity-logs/recent`; the CSV action fetches the full paged history on demand. Staff desktop cards use aligned grid rows so the Activity Logs and Privacy & Security containers share the same top and bottom edges.

**2026-12-08 — Browser-extension hydration warning:** Grammarly injected attributes into `<body>` before React hydration, triggering Next.js's hydration warning. The root layout now suppresses attribute mismatch warnings on `<body>` only; app markup remains subject to normal hydration checks.

**2026-12-07 — Phase 8 RLS check:** migration review confirms RLS is enabled on the application tables and no RLS policies are created. Added `vmmc backend/scripts/check-rls.sql` for a live read-only Supabase SQL verification. The local backend `.env` is now configured, but the hosted database has not yet been queried.

**2026-12-07 — Phase 9 On Leave:** `ON_LEAVE` was added to the compliance-state migration, monitoring classifier, dashboard pending-action logic, and shared/status UI labels. Admin API supports setting or resetting `ON_LEAVE` for the current-cycle compliance record. Both builds and backend 61/frontend 24 test suites pass.

**2026-12-07 — Phase 9 Hep B titer:** immunizations now support `titerStatus` (`REACTIVE` / `NON_REACTIVE`) and a non-reactive Hepatitis B titer sets the dose as due now for a booster prompt. Backend build and 61 tests pass.

**2026-12-08 — Phase 9 certificate safety:** fixed a misleading API response that marked an ADMIN-approved document `certificateEligible: true` despite requiring physician clearance. Admin review now returns `certificateEligible: false` until physician review exists. Physician verification, physician review, and PDF generation remain outstanding; backend tests cover the eligibility guard.

**2026-12-07 — Phase 9 certificate wording:** the agreed office name (`TB DOTS`) and pulmonary-clearance wording are requirements for future certificate rendering; no certificate is currently generated.

**2026-12-07 — Phase 9 admin phone:** when an administrator has an Office Phone/Mobile number, Profile shows an `Open Compliance Registry` action that navigates to `/compliance`. Frontend build and 24 tests pass.

**2026-12-07 — Phase 9 document scope:** uploads now support `APE`, `SPUTUM_SMEAR`, and `PRE_EMPLOYMENT` categories. Both new categories are available in the upload result-details UI and sent to the backend. Both builds and all unit suites pass.

**2026-12-07 — Phase 9 HR role:** added `HR` to backend/frontend role types and portal role mapping. HR can access the tracker/dossier and full clinical-result views. Both builds and all unit suites pass.

**2026-12-07 — Phase 9 bulk exam dates:** no past exam date may be bulk-loaded without a supporting document. An APE import should validate each row against a document/file reference before accepting it.

**2026-12-07 — Paper/document cleanup:** no live Chapter 4 stress/UAT claim is backed until the real Supabase-backed API is run. Unit suites and builds are verified; the mock bell test is verified. The documented Informational meaning is routine notice or normal record update.

**2026-12-07 — Known gap: Change PIN:** corrected the Profile PIN-window wording so it no longer promises that the PIN authorizes sensitive actions elsewhere. Backend PIN update/verification remains intact. Frontend build and 24 tests pass.

**2026-12-07 — Known gap: device removal:** removing a registered device deletes the device row, revokes active Supabase sessions globally, and redirects the UI to login. Both builds and all unit suites pass.

**2026-12-07 — Known gap: privacy switches:** `telemetryLogging` is now enforced by `AuditService`; when false, actor audit rows are not written. Profile save/read remains functional for sharing/encryption preferences, but end-to-end encryption and department sharing need dedicated implementations before they can be enforced.

**2026-12-07 — Known gap: list empty-flash:** main Dashboard, Compliance, and Upload lists already gate rendering behind loading/skeleton states. No broad timing change was added because the current components do not render empty lists before their API read completes.

**2026-12-08 — Data Log CSV limitation:** export currently builds the full paged activity log CSV in the browser. Very large exports still need a memory/performance pass.

**2026-12-07 — Known gap: demo phones:** no phone numbers were invented or assigned; the requested `no-op` choice leaves demo-account phones unchanged.

## 3 · Run it

```bash
# from the repo root — boots both, one command
npm install   # first time only
npm run dev
```

- Frontend: **http://localhost:3000**
- Backend API: **http://localhost:8443/api** (Swagger at `/api/docs`)

`vmmc backend/.env` is locally configured with Supabase project values and is git-ignored; never copy those values into tracked files or print them. `.env.local` in `vmmc frontend` needs nothing but the default `NEXT_PUBLIC_API_URL` (already points at localhost:8443).

Two custom commands exist for this exact workflow: **`/dev-restart`** (kill stale servers, restart both, health-check) and **`/verify`** (typecheck + unit tests + e2e, both repos).

## 4 · Run the tests

Three layers, two of them per-repo and one consolidated:

```bash
cd "vmmc backend" && npm test    # Jest, 51 unit tests
cd "vmmc frontend" && npm test   # Vitest, pure src/lib/* logic only (no jsdom/rendering)
npm run test:e2e                 # from the repo root — Playwright, e2e/api/ + e2e/ui/, both repos
```

`npm run test:e2e` boots (or reuses, if already running) both dev servers itself — no manual setup needed. See `SYSTEM_ARCHITECTURE.md` §2 for how these three fit together.

## 5 · Test accounts

Real, working accounts (not the fictional `@vmmc.gov.ph` seed data — these use real inboxes, so password-reset/OTP email testing actually works end to end):

| Role | Employee ID | Login email | Password |
|---|---|---|---|
| Staff (Radiologist) | `VMMC-25-0021` | mjlor1126@gmail.com | `asd123` |
| Admin | `VMMC-25-0022` | markjoseph.arambulo.cics@ust.edu.ph | `asd123` |
| Unit Head (Dietary Unit Supervisor) | `VMMC-25-0023` | emjeeyy.arambulo@gmail.com | `asd123` |

Login uses **Employee ID**, not email — the email is only the underlying Supabase Auth identity. The Unit Head account logs in via the **Staff** portal tab, not Admin — `UNIT_HEAD` and `STAFF` share the staff portal (`PORTAL_ROLES.staff`), only `ADMIN` uses the admin one; the department-scoped Staff Registry vs. the own-record view is what actually distinguishes STAFF from UNIT_HEAD once logged in. Plus ~20 fictional demo employees from the original seed (`vmmc backend/supabase/seed.sql`) sharing whatever `SEED_DEMO_PASSWORD` is set to in `.env` — those can't receive real email/SMS.

## 6 · What's left — next steps for whoever picks this up

**Known gaps in what's already built** (flagged on purpose, not bugs to "discover"):
- **Email MFA rollout prerequisite:** apply migration `20261208000003_email_login_mfa.sql` to the Supabase project before using the updated API. Configure SMTP outside local development; otherwise the backend's development fallback logs the one-time code to its console. The session-verification table is server-only (RLS enabled, no user policies).
- **Office Phone on Account Settings doesn't survive a page reload.** `PATCH /me/profile` saves it, but `GET /me/profile` doesn't select `phone` from the DB, so a fresh load always shows it blank. Small, known, unfixed.
- **`VMMC_TBDOTS_BuildSpec.md`** (repo root) is left as a historical record of the original plan — intentionally *not* updated to reflect post-launch changes. `docs/SYSTEM_ARCHITECTURE.md` is the current source of truth.
- **Privacy preferences are not yet enforcement:** the current `encryptRecords` and department-sharing preferences do not implement E2EE or per-record consent. The agreed model requires client-only encryption, explicit key sharing to verified/scoped recipients, and a user-held recovery backup with no server escrow.
- **No physician-verified certificate workflow or PDF generator:** current document approvals are ADMIN-signature-backed and do not verify a physician. The agreed certificate must wait for an audited, out-of-band-verified physician designation and physician review.
- **No verified live Supabase/RLS pass yet:** `vmmc backend/.env` now contains the required Supabase settings, but `scripts/check-rls.sql` has not been run against the hosted project.
- **No real Safari/phone notification pass:** only the mocked Playwright Chromium check is recorded; real device and real-notice behavior still needs a signed-in test session.
- **No current stress/UAT or deployment sign-off:** a local Supabase environment is configured, but no fresh live stress/UAT pass or deployment sign-off has been recorded, and no deployment target has been provided. Historical script/test descriptions are not a substitute for fresh evidence.

**Not built yet:**
- **No CI/CD.** The `e2e/` suite and both repos' unit tests exist and pass, but nothing runs them automatically on push/PR — there's no GitHub Actions workflow (or equivalent) yet. Worth setting up once the repo is actually pushed to GitHub (see the root `.gitignore`/repo-hygiene work — §7).
- **No deployment.** This runs locally only. Hosting, environment/secrets management, and a real domain were explicitly out of scope per the original buildspec — revisit if/when this needs to go live somewhere real.

If you pick up any of these, update this section (delete the item, or move it to "known gaps" if you decide not to finish it) — don't let it silently go stale.

## 7 · Where the deep documentation lives

Right here in `docs/`, alongside this file (this was previously split across both repos):

- [`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md) — whole-system view, start here
- [`BACKEND_ARCHITECTURE.md`](BACKEND_ARCHITECTURE.md) — NestJS/Supabase API, the M&E engine, RBAC
- [`FRONTEND_ARCHITECTURE.md`](FRONTEND_ARCHITECTURE.md) — Next.js UI, styling convention, component patterns

`vmmc frontend/AGENTS.md`/`CLAUDE.md` (plus `FRONTEND_STANDARDS.md`, its visual/interaction conventions rulebook) stayed where they are — that's "how to work in this specific repo" reference, not a system-level doc. `vmmc backend` has no separate `AGENTS.md`; its equivalent guidance lives directly in `BACKEND_ARCHITECTURE.md`. The repo **root** now has its own [`AGENTS.md`](../AGENTS.md)/`CLAUDE.md` too — repo-wide conventions that apply regardless of which half you're working in, including §9 below.

## 8 · If you're an AI assistant picking this up

Read the root [`AGENTS.md`](../AGENTS.md), [`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md) §7 (phase history), and this file before doing anything. `vmmc frontend` additionally has its own `AGENTS.md`/`CLAUDE.md` with repo-specific conventions — `FRONTEND_STANDARDS.md` in particular has hard-won gotchas (styling convention, responsive breakpoint traps, Playwright locator quirks) that will waste real time to rediscover if skipped.

## 9 · Keeping this documentation current

This isn't optional, and it isn't just for AI assistants: **after any change worth remembering — a bug fix, a new feature, a reverted experiment, a new test account, a config change — update whichever of these docs it actually affects before considering the change done.** That usually means this file (current status, next steps, test accounts) and, if the change is architectural rather than a status update, the relevant `docs/*_ARCHITECTURE.md` too. See the root `AGENTS.md` for the full rule. The alternative — docs that quietly drift from what the code actually does — is worse than no docs at all, because they actively mislead instead of just being silent.
