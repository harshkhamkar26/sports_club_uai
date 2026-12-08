# Phase 1.4 — PostgreSQL Data Model, RLS & Security Architecture

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    profiles ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned_via
    profiles ||--o| alumni_profiles : extends
    profiles ||--o{ mentorship_requests : requests_as_member
    alumni_profiles ||--o{ mentorship_requests : receives_as_alumnus
    profiles ||--o{ leadership_terms : optional_account
    sports ||--o{ achievements : categorizes
    sports ||--o{ events : categorizes
    events ||--o{ event_participants : includes
    profiles ||--o{ event_participants : participates
    olympic_editions ||--o{ teams : fields
    olympic_editions ||--o{ events : schedules
    events ||--o{ results : produces
    teams ||--o{ results : earns
    media ||--o{ articles : illustrates
    profiles ||--o{ audit_log : actor
    media ||--o{ media_removal_requests : flagged_in
```

---

## 2. Core Tables & Columns

Every content table includes `is_sample boolean not null default false` so demonstration records show a visible **Sample** badge in the UI and can be removed atomically (`DELETE FROM ... WHERE is_sample = true`) via one CLI/admin command.

### Identity, Access & Settings
1. **`profiles`** (1:1 with `auth.users.id`)
   - `id uuid primary key references auth.users(id) on delete cascade`
   - `account_type text not null check (account_type in ('student','alumni'))`
   - `full_name text not null`
   - `email text not null unique`
   - `student_id text` (required for `student` accounts)
   - `academic_year text`
   - `department text`
   - `self_declared_club_role text` *(informational only — grants zero permissions)*
   - `approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected'))`
   - `rejection_reason text`
   - `approved_by uuid references profiles(id)`
   - `approved_at timestamptz`
   - `avatar_media_id uuid references media(id)`
   - `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

2. **`roles`**
   - `id uuid primary key default gen_random_uuid()`
   - `slug text not null unique check (slug in ('super_admin','club_admin','president','alumni_manager','content_editor','member','alumni'))`
   - `name text not null`, `description text not null`

3. **`user_roles`** (join table allowing multi-role separation without mutating `profiles`)
   - `user_id uuid not null references profiles(id) on delete cascade`
   - `role_id uuid not null references roles(id) on delete cascade`
   - `assigned_by uuid references profiles(id)`, `assigned_at timestamptz not null default now()`
   - `primary key (user_id, role_id)`

4. **`site_settings`** (singleton config row `id = 1`)
   - `id int primary key default 1 check (id = 1)`
   - `allowed_email_domains text[] not null default array['universalai.in']`
   - `max_open_mentorship_requests int not null default 3`
   - `active_olympic_edition_id uuid`
   - `club_origin_story text`, `club_vision text`, `club_values jsonb`, `club_traditions jsonb`
   - `updated_by uuid references profiles(id)`, `updated_at timestamptz not null default now()`

### Heritage & Leadership ("The Baton")
5. **`leadership_terms`**
   - `id uuid primary key default gen_random_uuid()`
   - `role_type text not null check (role_type in ('president','patron','hall_of_fame'))`
   - `person_name text not null`
   - `tenure_label text not null` *(e.g. `'2022'`, `'2023'`, `'Current'`, `'Patron'`)*
   - `start_year int`, `end_year int`
   - `is_current boolean not null default false`
   - `sort_order int not null default 0`
   - `profile_id uuid references profiles(id)` *(optional link to user account for baton transfer)*
   - `portrait_media_id uuid references media(id)`
   - `introduction text`, `contributions text`, `highlights jsonb`, `pronoun_confirmed text` *(null unless verified; Patron renders pronoun-neutral if null)*
   - `is_verified boolean not null default false`
   - `is_sample boolean not null default false`
   - `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

### Sports, Achievements & Events
6. **`sports`**
   - `id uuid primary key default gen_random_uuid()`
   - `name text not null unique`, `slug text not null unique`, `category text`, `is_active boolean not null default true`
   - `is_sample boolean not null default false`

7. **`achievements`**
   - `id uuid primary key default gen_random_uuid()`
   - `title text not null`
   - `sport_id uuid not null references sports(id)`
   - `academic_year text not null` *(e.g. `'2024-25'`)*
   - `competition_level text not null check (competition_level in ('inter-college','inter-university','state','national','international'))`
   - `category text not null check (category in ('team','individual','award'))`
   - `placement text not null` *(e.g. `'Winner'`, `'Runner-Up'`, `'Gold'`)*
   - `event_name text not null`, `event_date date`, `location text`
   - `story text`, `squad_members jsonb not null default '[]'::jsonb` *(array of verified names/positions)*
   - `trophy_media_ids uuid[] not null default '{}'`
   - `is_featured boolean not null default false`
   - `is_verified boolean not null default false`
   - `is_sample boolean not null default false`
   - `created_at timestamptz not null default now()`
   - *Note: All statistics & counts on `/achievements` and `/` are computed via SQL views/aggregates over `achievements`, never typed manually.*

8. **`events`**
   - `id uuid primary key default gen_random_uuid()`
   - `title text not null`, `slug text not null unique`
   - `event_type text not null check (event_type in ('club_event','tournament','olympics_fixture','announcement'))`
   - `sport_id uuid references sports(id)`
   - `olympic_edition_id uuid references olympic_editions(id)`
   - `starts_at timestamptz`, `ends_at timestamptz`
   - `is_date_confirmed boolean not null default false` *(countdown renders ONLY when `true` and `starts_at > now()`)*
   - `venue text`, `description text`
   - `visibility text not null default 'public' check (visibility in ('public','members_only'))`
   - `is_featured_countdown boolean not null default false`
   - `is_sample boolean not null default false`
   - `created_at timestamptz not null default now()`

9. **`event_participants`**
   - `id uuid primary key default gen_random_uuid()`
   - `event_id uuid not null references events(id) on delete cascade`
   - `profile_id uuid not null references profiles(id) on delete cascade`
   - `role_in_event text not null default 'participant'`
   - `status text not null default 'registered' check (status in ('registered','attended','withdrawn'))`
   - `unique (event_id, profile_id)`

### UAI Sports Olympics
10. **`olympic_editions`**
    - `id uuid primary key default gen_random_uuid()`
    - `year int not null unique`, `title text not null`, `theme_tagline text`
    - `status text not null default 'upcoming' check (status in ('upcoming','live','completed','archived'))`
    - `opening_ceremony_at timestamptz`, `closing_ceremony_at timestamptz`, `opening_ceremony_notes text`
    - `tie_break_rule text not null default 'gold_silver_bronze_points' check (tie_break_rule in ('gold_silver_bronze_points','points_then_gold','total_medals_then_gold'))`
    - `tie_break_description text not null` *(plain-English rule displayed directly on `/olympics/[year]`)*
    - `points_config jsonb not null default '{"gold":5,"silver":3,"bronze":1}'::jsonb`
    - `individual_awards jsonb not null default '[]'::jsonb`
    - `next_edition_note text`
    - `is_sample boolean not null default false`

11. **`teams`** (Houses / Teams per Olympic Edition)
    - `id uuid primary key default gen_random_uuid()`
    - `edition_id uuid not null references olympic_editions(id) on delete cascade`
    - `name text not null`, `slug text not null`, `color_hex text`, `captain_name text`
    - `is_sample boolean not null default false`
    - `unique (edition_id, slug)`

12. **`results`**
    - `id uuid primary key default gen_random_uuid()`
    - `edition_id uuid not null references olympic_editions(id) on delete cascade`
    - `event_id uuid not null references events(id) on delete cascade`
    - `team_id uuid not null references teams(id) on delete cascade`
    - `athlete_or_squad_name text not null`
    - `placement int not null check (placement >= 1)`
    - `medal text not null default 'none' check (medal in ('gold','silver','bronze','none'))`
    - `score_display text`, `is_record boolean not null default false`, `notes text`
    - `entered_by uuid references profiles(id)`, `created_at timestamptz not null default now()`
    - `is_sample boolean not null default false`

- **Computed View (`olympic_medal_tally`)**: Aggregates `results` joined with `teams` and `olympic_editions` to return `gold_count`, `silver_count`, `bronze_count`, `total_medals`, `total_points`, and deterministic `rank` ordered according to `olympic_editions.tie_break_rule`.

### Media, News & Removal Requests
13. **`media`**
    - `id uuid primary key default gen_random_uuid()`
    - `storage_path text not null`, `public_url text`, `media_type text not null check (media_type in ('image','video'))`
    - `title text`, `alt_text text not null`
    - `caption_event text not null`, `caption_year int not null`
    - `category text not null check (category in ('victories','tournaments','training','behind_the_scenes','celebrations','olympics','club_events','past_leadership'))`
    - `focal_x int not null default 50 check (focal_x between 0 and 100)`
    - `focal_y int not null default 50 check (focal_y between 0 and 100)`
    - `video_captions_vtt_path text` *(WCAG 2.2 AA captions when video has speech)*
    - `is_memory_of_the_month boolean not null default false`
    - `olympic_edition_id uuid references olympic_editions(id)`
    - `leadership_term_id uuid references leadership_terms(id)`
    - `uploaded_by uuid references profiles(id)`, `created_at timestamptz not null default now()`
    - `is_sample boolean not null default false`

14. **`media_removal_requests`**
    - `id uuid primary key default gen_random_uuid()`
    - `media_id uuid not null references media(id) on delete cascade`
    - `requester_name text not null`, `requester_email text not null`, `reason text not null`
    - `status text not null default 'open' check (status in ('open','removed','declined'))`
    - `reviewed_by uuid references profiles(id)`, `created_at timestamptz not null default now()`

15. **`articles`** (News & Announcements)
    - `id uuid primary key default gen_random_uuid()`
    - `title text not null`, `slug text not null unique`
    - `category text not null check (category in ('announcement','match_report','feature','olympics','alumni_story'))`
    - `excerpt text not null`, `body_mdx text not null`
    - `cover_media_id uuid references media(id)`
    - `author_id uuid references profiles(id)`
    - `status text not null default 'draft' check (status in ('draft','scheduled','published','archived'))`
    - `is_lead_story boolean not null default false`
    - `is_pinned_announcement boolean not null default false`
    - `published_at timestamptz`
    - `visibility text not null default 'public' check (visibility in ('public','members_only'))`
    - `is_sample boolean not null default false`
    - `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

### Alumni Connect & Mentorship
16. **`alumni_invitations`**
    - `id uuid primary key default gen_random_uuid()`
    - `email text not null`, `full_name text not null`
    - `token_hash text not null unique`, `expires_at timestamptz not null`
    - `invited_by uuid not null references profiles(id)`
    - `accepted_at timestamptz`, `created_at timestamptz not null default now()`

17. **`alumni_profiles`**
    - `id uuid primary key references profiles(id) on delete cascade`
    - `graduation_year int not null`, `former_club_role text`, `sports text[] not null default '{}'`
    - `company text`, `designation text`, `industry text`, `linkedin_url text`, `contact_email text`
    - `achievements_summary text`, `advice_post text`, `mentorship_available boolean not null default false`
    - `public_spotlight_consent boolean not null default false` *(required for `/alumni`)*
    - `is_spotlight_curated boolean not null default false` *(set by `alumni_manager`)*
    - `is_hidden boolean not null default false` *(alumnus can hide profile anytime)*
    - `visible_fields jsonb not null default '{"company":true,"designation":true,"industry":true,"linkedin_url":false,"contact_email":false}'::jsonb`
    - `is_sample boolean not null default false`
    - `updated_at timestamptz not null default now()`

18. **`mentorship_requests`**
    - `id uuid primary key default gen_random_uuid()`
    - `requester_id uuid not null references profiles(id) on delete cascade`
    - `alumnus_id uuid not null references alumni_profiles(id) on delete cascade`
    - `goal text not null`, `message text not null`
    - `status text not null default 'pending' check (status in ('pending','accepted','declined','withdrawn'))`
    - `response_note text`
    - `created_at timestamptz not null default now()`, `responded_at timestamptz`

### Private Documents & Audit Log
19. **`documents`**
    - `id uuid primary key default gen_random_uuid()`
    - `title text not null`, `category text not null`, `description text`
    - `storage_path text not null`, `mime_type text not null`, `file_size_bytes int not null`
    - `uploaded_by uuid references profiles(id)`, `created_at timestamptz not null default now()`
    - `is_sample boolean not null default false`

20. **`audit_log`** (append-only; no `UPDATE`/`DELETE` policies for any user)
    - `id uuid primary key default gen_random_uuid()`
    - `actor_id uuid references profiles(id)`
    - `action text not null` *(e.g. `'member.approved'`, `'role.assigned'`, `'baton.passed'`, `'article.published'`, `'media.deleted'`)*
    - `target_table text not null`, `target_id text not null`
    - `metadata jsonb not null default '{}'::jsonb`
    - `created_at timestamptz not null default now()`

---

## 3. Row-Level Security (RLS) Policy Matrix

| Table | `anon` (Public) | `pending` / `rejected` | `member` (Approved) | `alumni` | Elevated Admin Roles |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `profiles` | None | `SELECT` own row only | `SELECT` own row | `SELECT` own row | `president` / `club_admin` / `super_admin` (`SELECT`, `UPDATE` approval); `super_admin` all |
| `user_roles` | None | `SELECT` own roles | `SELECT` own roles | `SELECT` own roles | `super_admin` full `INSERT`/`DELETE` |
| `leadership_terms` | `SELECT` all | `SELECT` all | `SELECT` all | `SELECT` all | `president`, `club_admin`, `super_admin` write |
| `sports`, `achievements`, `olympic_editions`, `teams`, `results` | `SELECT` all | `SELECT` all | `SELECT` all | `SELECT` all | `club_admin`, `super_admin` write |
| `events` | `SELECT` where `visibility='public'` | `SELECT` where `visibility='public'` | `SELECT` all | `SELECT` all | `president`, `club_admin`, `super_admin` write |
| `media` | `SELECT` all | `SELECT` all | `SELECT` all | `SELECT` all | `content_editor`, `club_admin`, `super_admin` write |
| `articles` | `SELECT` where `visibility='public'` & `status='published'` & `published_at<=now()` | Same as `anon` | `SELECT` published (`public` + `members_only`) | Same as `member` | `content_editor`, `club_admin`, `super_admin` write (`president` for announcements) |
| `alumni_profiles` | `SELECT` via public spotlight view ONLY where `public_spotlight_consent=true` & `is_spotlight_curated=true` & `is_hidden=false` (excludes `contact_email`!) | None | `SELECT` via directory view where `is_hidden=false` (respects `visible_fields`; `contact_email` ONLY if accepted `mentorship_requests` exists) | Full `SELECT`/`UPDATE`/`DELETE` on own row | `alumni_manager`, `super_admin` manage spotlight flag & invitations |
| `mentorship_requests` | None | None | `SELECT` / `INSERT` own (`requester_id = auth.uid()`) | `SELECT` / `UPDATE` where `alumnus_id = auth.uid()` | `alumni_manager`, `super_admin` read metrics |
| `documents` | None | None | `SELECT` metadata + server-signed URLs | `SELECT` metadata + server-signed URLs | `club_admin`, `super_admin` write |
| `audit_log` | None | None | None | None | `club_admin`, `super_admin` `SELECT` only; server triggers/RPCs `INSERT` |

---

## 4. Storage, Uploads & Validation Security

- **Buckets**:
  - `public-media`: Public read, authenticated elevated-role write (`image/jpeg`, `image/png`, `image/webp` max 10 MB; `video/mp4` max 50 MB; `.vtt` max 1 MB).
  - `member-documents`: **Private** bucket (`public = false`). Zero direct public access. Download links are generated server-side via `supabase.storage.from('member-documents').createSignedUrl(path, 300)` (5-minute TTL) only after verifying `approval_status = 'approved'`.
- **Input Validation**: Every form and Route Handler / Server Action validates payloads with shared **Zod** schemas on both client and server.
- **Rate Limiting**: Login, signup, password reset, search, mentorship creation, and photo removal requests enforce sliding-window rate limits on server endpoints.
- **Bootstrap Super Admin**: Created exclusively via a CLI script (`scripts/create-super-admin.ts`) using `SUPABASE_SERVICE_ROLE_KEY` in local/CI setup—never exposed in web routes or client bundles.
