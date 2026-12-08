-- 0001_initial_schema.sql
-- Universal AI University (UAI) Sports Club — PostgreSQL Schema

create extension if not exists "pgcrypto";

-- 1. Roles
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (
    slug in (
      'super_admin',
      'club_admin',
      'president',
      'alumni_manager',
      'content_editor',
      'member',
      'alumni'
    )
  ),
  name text not null,
  description text not null
);

insert into public.roles (slug, name, description) values
  ('super_admin', 'Super Admin', 'Full access including role assignment, baton transfer, and site settings'),
  ('club_admin', 'Club Administrator', 'Approve members; manage events, achievements, Olympics, and content'),
  ('president', 'President', 'Approve members; publish announcements; edit events and leadership entries'),
  ('alumni_manager', 'Alumni Manager', 'Invite and manage alumni; curate public spotlights'),
  ('content_editor', 'Content Editor', 'Manage news articles, gallery media, and editorial content'),
  ('member', 'Member', 'Approved club member with portal, alumni directory, and mentorship access'),
  ('alumni', 'Alumni', 'Verified alumnus with profile visibility controls, advice posts, and mentorship inbox')
on conflict (slug) do nothing;

-- 2. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  account_type text not null default 'student' check (account_type in ('student', 'alumni')),
  full_name text not null,
  email text not null unique,
  student_id text,
  academic_year text,
  department text,
  self_declared_club_role text,
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  rejection_reason text,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  avatar_media_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. User Roles
create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

-- 4. Sports
create table if not exists public.sports (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  category text not null default 'team',
  is_active boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Olympic Editions
create table if not exists public.olympic_editions (
  id uuid primary key default gen_random_uuid(),
  year int not null unique,
  title text not null,
  theme_tagline text,
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed', 'archived')),
  opening_ceremony_at timestamptz,
  closing_ceremony_at timestamptz,
  opening_ceremony_notes text,
  tie_break_rule text not null default 'gold_first' check (
    tie_break_rule in ('gold_first', 'points_then_gold', 'total_medals_then_gold')
  ),
  tie_break_description text not null default 'Ranked by Gold medals first, then Silver, then Bronze; ties broken by total points.',
  points_config jsonb not null default '{"gold":5,"silver":3,"bronze":1}'::jsonb,
  individual_awards jsonb not null default '[]'::jsonb,
  next_edition_note text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Site Settings (singleton row)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  allowed_email_domains text[] not null default array['universalai.in', 'uai.edu.in'],
  max_open_mentorship_requests int not null default 3,
  active_olympic_edition_id uuid references public.olympic_editions(id) on delete set null,
  club_origin_story text,
  club_vision text,
  club_values jsonb not null default '[]'::jsonb,
  club_traditions jsonb not null default '[]'::jsonb,
  university_relationship text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- 7. Leadership Terms ("The Baton")
create table if not exists public.leadership_terms (
  id uuid primary key default gen_random_uuid(),
  role_type text not null check (role_type in ('president', 'patron', 'hall_of_fame')),
  person_name text not null,
  tenure_label text not null,
  start_year int,
  end_year int,
  is_current boolean not null default false,
  sort_order int not null default 0,
  profile_id uuid references public.profiles(id) on delete set null,
  portrait_media_id uuid,
  introduction text,
  contributions text,
  achievements_summary text,
  tenure_memories text,
  pronoun_confirmed text,
  is_verified boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Media
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  public_url text,
  media_type text not null check (media_type in ('image', 'video')),
  title text,
  alt_text text not null,
  caption_event text not null,
  caption_year int not null,
  category text not null check (
    category in (
      'victories',
      'tournaments',
      'training',
      'behind_the_scenes',
      'celebrations',
      'olympics',
      'club_events',
      'past_leadership'
    )
  ),
  focal_x int not null default 50 check (focal_x between 0 and 100),
  focal_y int not null default 50 check (focal_y between 0 and 100),
  video_captions_vtt_path text,
  is_memory_of_the_month boolean not null default false,
  olympic_edition_id uuid references public.olympic_editions(id) on delete set null,
  leadership_term_id uuid references public.leadership_terms(id) on delete set null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add constraint profiles_avatar_media_fk
  foreign key (avatar_media_id) references public.media(id) on delete set null;

alter table public.leadership_terms
  add constraint leadership_portrait_media_fk
  foreign key (portrait_media_id) references public.media(id) on delete set null;

-- 9. Teams (Houses in Olympic Editions)
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.olympic_editions(id) on delete cascade,
  name text not null,
  slug text not null,
  color_hex text,
  captain_name text,
  is_sample boolean not null default false,
  unique (edition_id, slug)
);

-- 10. Achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sport_id uuid not null references public.sports(id) on delete restrict,
  academic_year text not null,
  competition_level text not null check (
    competition_level in ('inter-college', 'inter-university', 'state', 'national', 'international')
  ),
  category text not null check (category in ('team', 'individual', 'award')),
  placement text not null,
  event_name text not null,
  event_date date,
  location text,
  story text,
  squad_members jsonb not null default '[]'::jsonb,
  trophy_media_ids uuid[] not null default '{}',
  is_featured boolean not null default false,
  is_verified boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 11. Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  event_type text not null check (event_type in ('club_event', 'tournament', 'olympics_fixture', 'announcement')),
  sport_id uuid references public.sports(id) on delete set null,
  olympic_edition_id uuid references public.olympic_editions(id) on delete set null,
  starts_at timestamptz,
  ends_at timestamptz,
  is_date_confirmed boolean not null default false,
  venue text,
  description text,
  visibility text not null default 'public' check (visibility in ('public', 'members_only')),
  is_featured_countdown boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 12. Event Participants
create table if not exists public.event_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_in_event text not null default 'participant',
  status text not null default 'registered' check (status in ('registered', 'attended', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (event_id, profile_id)
);

-- 13. Olympic Results
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.olympic_editions(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  athlete_or_squad_name text not null,
  placement int not null check (placement >= 1),
  medal text not null default 'none' check (medal in ('gold', 'silver', 'bronze', 'none')),
  score_display text,
  is_record boolean not null default false,
  notes text,
  entered_by uuid references public.profiles(id) on delete set null,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. Articles (News & Announcements)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null check (category in ('announcement', 'match_report', 'feature', 'olympics', 'alumni_story')),
  excerpt text not null,
  body_mdx text not null,
  cover_media_id uuid references public.media(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  is_lead_story boolean not null default false,
  is_pinned_announcement boolean not null default false,
  published_at timestamptz,
  visibility text not null default 'public' check (visibility in ('public', 'members_only')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. Alumni Invitations
create table if not exists public.alumni_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  invited_by uuid not null references public.profiles(id) on delete cascade,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 16. Alumni Profiles
create table if not exists public.alumni_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  graduation_year int not null,
  former_club_role text,
  sports text[] not null default '{}',
  company text,
  designation text,
  industry text,
  linkedin_url text,
  contact_email text,
  achievements_summary text,
  advice_post text,
  mentorship_available boolean not null default false,
  public_spotlight_consent boolean not null default false,
  is_spotlight_curated boolean not null default false,
  is_hidden boolean not null default false,
  visible_fields jsonb not null default '{"company":true,"designation":true,"industry":true,"linkedin_url":false,"contact_email":false}'::jsonb,
  is_sample boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 17. Mentorship Requests
create table if not exists public.mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  alumnus_id uuid not null references public.alumni_profiles(id) on delete cascade,
  goal text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'withdrawn')),
  response_note text,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

-- 18. Member Documents
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text,
  storage_path text not null,
  mime_type text not null,
  file_size_bytes int not null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 19. Media Removal Requests
create table if not exists public.media_removal_requests (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.media(id) on delete cascade,
  requester_name text not null,
  requester_email text not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'removed', 'declined')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 20. Append-Only Audit Log
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_achievements_filters on public.achievements (sport_id, academic_year, competition_level, category);
create index if not exists idx_events_starts_at on public.events (starts_at);
create index if not exists idx_results_edition_team on public.results (edition_id, team_id);
create index if not exists idx_articles_status_pub on public.articles (status, published_at);
create index if not exists idx_media_category_year on public.media (category, caption_year);
create index if not exists idx_mentorship_requester on public.mentorship_requests (requester_id, status);
create index if not exists idx_mentorship_alumnus on public.mentorship_requests (alumnus_id, status);

-- Computed View: Olympic Medal Tally
create or replace view public.olympic_medal_tally as
select
  t.edition_id,
  t.id as team_id,
  t.name as team_name,
  t.slug as team_slug,
  t.color_hex,
  count(r.id) filter (where r.medal = 'gold')::int as gold_count,
  count(r.id) filter (where r.medal = 'silver')::int as silver_count,
  count(r.id) filter (where r.medal = 'bronze')::int as bronze_count,
  count(r.id) filter (where r.medal in ('gold', 'silver', 'bronze'))::int as total_medals,
  (
    count(r.id) filter (where r.medal = 'gold') * coalesce((oe.points_config->>'gold')::int, 5) +
    count(r.id) filter (where r.medal = 'silver') * coalesce((oe.points_config->>'silver')::int, 3) +
    count(r.id) filter (where r.medal = 'bronze') * coalesce((oe.points_config->>'bronze')::int, 1)
  )::int as total_points
from public.teams t
join public.olympic_editions oe on oe.id = t.edition_id
left join public.results r on r.team_id = t.id and r.edition_id = t.edition_id
group by t.edition_id, t.id, t.name, t.slug, t.color_hex, oe.points_config;

-- Computed View: Public Alumni Spotlights (strictly excludes contact_email)
create or replace view public.public_alumni_spotlights as
select
  ap.id,
  p.full_name,
  ap.graduation_year,
  ap.former_club_role,
  ap.sports,
  ap.company,
  ap.designation,
  ap.industry,
  ap.achievements_summary,
  ap.advice_post,
  ap.is_sample
from public.alumni_profiles ap
join public.profiles p on p.id = ap.id
where ap.public_spotlight_consent = true
  and ap.is_spotlight_curated = true
  and ap.is_hidden = false
  and p.approval_status = 'approved';
