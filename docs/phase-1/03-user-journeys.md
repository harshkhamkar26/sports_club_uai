# Phase 1.3 — User Journeys & Workflows

## 1. Public Visitor / Authority / Prospective Student
1. Lands on `/` and moves through the 9-chapter story drawn together by the running-track lane line.
2. Clicks **Legacy** (`/legacy`) to inspect the Baton timeline (`2022 Dhatri Maheswari` → `2023 Yash Patil` → `2024 Khushi Yadav` → `2025 Harsh Khamkar` → `Current Rishabh Singh`) and the **Club Patron** (`Payal Singha`) section. Any unverified bio/quote/achievement shows an explicit placeholder state or is hidden cleanly.
3. Clicks **Achievements** (`/achievements`), filters by `sport=athletics&year=2025&level=inter-university&category=team`. The URL updates immediately so the filtered view can be shared or bookmarked. Clicking a trophy opens its squad, competition record, and photos.
4. Clicks **Olympics** (`/olympics/[year]`), reads the stated ranking/tie-break rule, inspects house medal tallies, schedule, and individual awards.
5. Opens **Search** (`/search`) and queries a name or tournament. Results are grouped (`People`, `Achievements`, `Events`, `Olympics`, `News`). Private member records and non-public alumni profiles **never** appear.
6. Opens **Moments** (`/moments`), navigates photos via keyboard (`ArrowLeft`/`ArrowRight`/`Escape`) or swipe, and if needed submits a **Photo Removal Request** (stored in DB and routed to Content Editors/Admins).

---

## 2. Student Member Onboarding, Gatekeeping & Portal
1. User visits `/signup` and submits:
   - Full name, university email (validated against allowed domain list in `site_settings`), Student ID, academic year, department, self-described club role *(stored as informational text only — grants zero permissions)*, password + confirmation.
2. Supabase Auth sends verification email (`/verify-email`). Unverified users cannot sign in.
3. Once email is verified, user's `profiles.approval_status` defaults to `pending`.
4. Logging in while `pending` or `rejected` redirects unconditionally (via Next.js middleware + server layout check) to `/status`, which displays current status and reason (if rejected). Direct requests to `/portal`, `/admin`, or API endpoints are blocked on server & RLS.
5. An authorized reviewer (`president`, `club_admin`, or `super_admin`) opens `/admin/members`, inspects Student ID and email, and approves the account (written to `audit_log`).
6. Approved user logs in via `/login` (with Remember Me + rate limiting), reaches `/portal`, views announcements, registered events, signed-URL documents (`/portal/documents`), and the full Alumni Directory (`/portal/directory`).

---

## 3. Alumni Connect & Mentorship Flow
1. **Invitation**: `Alumni Manager` (or `Super Admin`) creates an invitation in `/admin/alumni` for an alumnus's personal email. System generates a single-use expiring token link (`/alumni-invite/[token]`).
2. **Onboarding & Consent**: Alumnus sets password, completes profile (graduation year, former club role, sports, company, designation, industry, LinkedIn, achievements, advice, mentorship availability), selects **per-field member visibility** (`show_email_to_members`, `show_linkedin_to_members`, `show_company_to_members`, etc.), and explicitly toggles **Public Spotlight Consent** (`public_consent`) before appearing on `/alumni`. Alumnus can hide or delete their profile at any time.
3. **Discovery & Request**: Approved Student Member searches `/portal/directory` by graduation year, sport, industry, company, or mentorship availability.
4. **Spam-Limited Request**: Member submits a mentorship request with **goal** and **message**. Server enforces max open (`pending`) requests per member (configurable in `site_settings`, default e.g. `3`).
5. **Acceptance & Contact Reveal**: Alumnus views request in `/portal/mentorship` and clicks **Accept** or **Decline** (with optional note).
   - While `pending` or `declined`: alumnus's contact email / phone / private LinkedIn remain hidden from the requester at the RLS/API level.
   - Upon `accepted`: both parties see `accepted` status, and consented contact details are unlocked for that mentorship connection.

---

## 4. Editorial Publishing & Media Workflow
1. `Content Editor` (or `Club Admin` / `Super Admin`) creates an article in `/admin/content` with Zod-validated fields (`title`, `slug`, `category`, `excerpt`, `body`, `cover_media_id`, `status`: `draft` | `scheduled` | `published`, `published_at`).
2. Editor uploads photos to `media` with mandatory `caption_event`, `caption_year`, `alt_text`, `category`, `focal_x`/`focal_y` (0–100%), and optional `is_sample` flag. Uploads enforce strict MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `video/mp4`) and size limits.
3. Moving an article from `draft` to `published` (or reaching `scheduled` timestamp via cron/query filter `published_at <= now()`) makes it live at `/news/[slug]` and searchable in `/search`. Action is recorded in `audit_log`.

---

## 5. UAI Sports Olympics Scoring Workflow
1. `Club Admin` or `Super Admin` creates an `olympic_editions` record (`year`, `title`, `tie_break_rule`, `status`), adds participating `teams` (houses), `sports`, and `events`/schedule slots.
2. As events finish, admin enters rows into `results` (`event_id`, `team_id`, `athlete_name`, `placement`: 1/2/3/points, `medal`: `gold`|`silver`|`bronze`|`none`, `score_display`, `is_record`).
3. Database view / RPC immediately recalculates `medal_tally` and `leaderboard` using the edition's configured `tie_break_rule` (e.g., `gold_first` vs `total_points` -> `gold` -> `silver` -> `bronze`). No manual medal totals are ever typed in.

---

## 6. Presidential Transition ("The Baton" Guided Action)
1. Outgoing President (`2025 Harsh Khamkar` or current `Rishabh Singh`) completes term; `Super Admin` opens `/admin/roles` → **Pass the Baton**.
2. Guided multi-step confirmation:
   - Select outgoing current `leadership_terms` entry → sets `is_current = false`, freezes end year/date, locks tenure summary snapshot.
   - Select incoming approved member → creates/activates new `leadership_terms` entry (`is_current = true`), revokes `president` role from outgoing user (reverting to `member` unless other roles held), grants `president` role to incoming user.
   - Writes atomic `audit_log` entry recording both transitions.

---

## 7. Security & Permission-Denied Enforcement
- Any unauthenticated request to `/portal/*` or `/admin/*` redirects to `/login`.
- Any `pending` or `rejected` user requesting `/portal/*` or `/admin/*` redirects to `/status` (and API routes return `403 Forbidden`).
- Any `member` requesting `/admin/*` or calling a privileged Server Action / Route Handler receives a `403` permission-denied response from the server **and** is blocked at the PostgreSQL layer by Supabase RLS policies.
- Sample data purge (`npm run db:purge-sample` or Super Admin one-click action) deletes only rows where `is_sample = true` inside a transaction and logs the purge to `audit_log`.
