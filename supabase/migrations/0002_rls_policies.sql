-- 0002_rls_policies.sql
-- Row-Level Security & Storage Bucket Policies

-- Helper Functions
create or replace function public.is_approved_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and approval_status = 'approved'
  );
$$;

create or replace function public.has_any_role(role_slugs text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    join public.profiles p on p.id = ur.user_id
    where ur.user_id = auth.uid()
      and p.approval_status = 'approved'
      and r.slug = any(role_slugs)
  );
$$;

-- Enable RLS on all tables
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.site_settings enable row level security;
alter table public.leadership_terms enable row level security;
alter table public.sports enable row level security;
alter table public.olympic_editions enable row level security;
alter table public.teams enable row level security;
alter table public.media enable row level security;
alter table public.achievements enable row level security;
alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.results enable row level security;
alter table public.articles enable row level security;
alter table public.alumni_invitations enable row level security;
alter table public.alumni_profiles enable row level security;
alter table public.mentorship_requests enable row level security;
alter table public.documents enable row level security;
alter table public.media_removal_requests enable row level security;
alter table public.audit_log enable row level security;

-- Roles
create policy "Authenticated users read roles" on public.roles
  for select to authenticated using (true);

-- Profiles
create policy "Users view own profile" on public.profiles
  for select to authenticated using (id = auth.uid());

create policy "Admins view all profiles" on public.profiles
  for select to authenticated
  using (public.has_any_role(array['super_admin','club_admin','president','alumni_manager']));

create policy "Approved members view approved member names" on public.profiles
  for select to authenticated
  using (public.is_approved_user() and approval_status = 'approved');

create policy "Users insert own pending profile" on public.profiles
  for insert to authenticated
  with check (id = auth.uid() and approval_status = 'pending');

create policy "Users update safe own fields" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Admins update profile approvals" on public.profiles
  for update to authenticated
  using (public.has_any_role(array['super_admin','club_admin','president']));

-- User Roles
create policy "Users read own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create policy "Super admin manages all user_roles" on public.user_roles
  for all to authenticated
  using (public.has_any_role(array['super_admin']))
  with check (public.has_any_role(array['super_admin']));

-- Site Settings
create policy "Public read site settings" on public.site_settings
  for select to anon, authenticated using (true);

create policy "Super admin updates site settings" on public.site_settings
  for update to authenticated
  using (public.has_any_role(array['super_admin']))
  with check (public.has_any_role(array['super_admin']));

-- Leadership Terms
create policy "Public read leadership terms" on public.leadership_terms
  for select to anon, authenticated using (true);

create policy "Leadership editors write terms" on public.leadership_terms
  for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin','president']))
  with check (public.has_any_role(array['super_admin','club_admin','president']));

-- Sports, Olympics, Teams, Results, Achievements
create policy "Public read sports" on public.sports for select to anon, authenticated using (true);
create policy "Admins manage sports" on public.sports for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin']))
  with check (public.has_any_role(array['super_admin','club_admin']));

create policy "Public read olympic editions" on public.olympic_editions for select to anon, authenticated using (true);
create policy "Admins manage olympic editions" on public.olympic_editions for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin']))
  with check (public.has_any_role(array['super_admin','club_admin']));

create policy "Public read teams" on public.teams for select to anon, authenticated using (true);
create policy "Admins manage teams" on public.teams for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin']))
  with check (public.has_any_role(array['super_admin','club_admin']));

create policy "Public read results" on public.results for select to anon, authenticated using (true);
create policy "Admins manage results" on public.results for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin']))
  with check (public.has_any_role(array['super_admin','club_admin']));

create policy "Public read achievements" on public.achievements for select to anon, authenticated using (true);
create policy "Admins manage achievements" on public.achievements for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin']))
  with check (public.has_any_role(array['super_admin','club_admin']));

-- Events & Participants
create policy "Public read public events" on public.events
  for select to anon, authenticated
  using (visibility = 'public' or public.is_approved_user());

create policy "Event managers write events" on public.events
  for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin','president']))
  with check (public.has_any_role(array['super_admin','club_admin','president']));

create policy "Members read own participation" on public.event_participants
  for select to authenticated
  using (profile_id = auth.uid() or public.has_any_role(array['super_admin','club_admin','president']));

create policy "Approved members register themselves" on public.event_participants
  for insert to authenticated
  with check (profile_id = auth.uid() and public.is_approved_user());

create policy "Approved members update own registration" on public.event_participants
  for update to authenticated
  using (profile_id = auth.uid() and public.is_approved_user());

-- Media & Removal Requests
create policy "Public read media" on public.media
  for select to anon, authenticated using (true);

create policy "Editors manage media" on public.media
  for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin','content_editor']))
  with check (public.has_any_role(array['super_admin','club_admin','content_editor']));

create policy "Anyone can submit media removal request" on public.media_removal_requests
  for insert to anon, authenticated with check (true);

create policy "Editors review media removal requests" on public.media_removal_requests
  for select to authenticated
  using (public.has_any_role(array['super_admin','club_admin','content_editor']));

create policy "Editors update media removal requests" on public.media_removal_requests
  for update to authenticated
  using (public.has_any_role(array['super_admin','club_admin','content_editor']));

-- Articles
create policy "Public read published public articles" on public.articles
  for select to anon, authenticated
  using (
    (status = 'published' and (published_at is null or published_at <= now()) and (visibility = 'public' or public.is_approved_user()))
    or public.has_any_role(array['super_admin','club_admin','content_editor','president'])
  );

create policy "Editors manage articles" on public.articles
  for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin','content_editor','president']))
  with check (public.has_any_role(array['super_admin','club_admin','content_editor','president']));

-- Alumni Invitations & Profiles
create policy "Alumni managers manage invitations" on public.alumni_invitations
  for all to authenticated
  using (public.has_any_role(array['super_admin','alumni_manager']))
  with check (public.has_any_role(array['super_admin','alumni_manager']));

create policy "Approved members read non-hidden alumni directory" on public.alumni_profiles
  for select to authenticated
  using (
    id = auth.uid()
    or (public.is_approved_user() and is_hidden = false)
    or public.has_any_role(array['super_admin','alumni_manager'])
  );

create policy "Alumni manage own profile" on public.alumni_profiles
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Alumni manager curates spotlight" on public.alumni_profiles
  for update to authenticated
  using (public.has_any_role(array['super_admin','alumni_manager']));

-- Mentorship Requests
create policy "Users view own mentorship requests" on public.mentorship_requests
  for select to authenticated
  using (
    requester_id = auth.uid()
    or alumnus_id = auth.uid()
    or public.has_any_role(array['super_admin','alumni_manager'])
  );

create policy "Approved members create mentorship requests" on public.mentorship_requests
  for insert to authenticated
  with check (requester_id = auth.uid() and public.is_approved_user());

create policy "Alumni respond to mentorship requests" on public.mentorship_requests
  for update to authenticated
  using (alumnus_id = auth.uid() or requester_id = auth.uid());

-- Documents
create policy "Approved members read documents" on public.documents
  for select to authenticated
  using (public.is_approved_user());

create policy "Admins manage documents" on public.documents
  for all to authenticated
  using (public.has_any_role(array['super_admin','club_admin']))
  with check (public.has_any_role(array['super_admin','club_admin']));

-- Audit Log (append-only)
create policy "Admins read audit log" on public.audit_log
  for select to authenticated
  using (public.has_any_role(array['super_admin','club_admin']));

create policy "Privileged users append audit log" on public.audit_log
  for insert to authenticated
  with check (
    actor_id = auth.uid()
    and public.has_any_role(array['super_admin','club_admin','president','alumni_manager','content_editor'])
  );

-- Storage Buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','text/vtt']),
  ('member-documents', 'member-documents', false, 20971520, array['application/pdf','image/png','image/jpeg','text/plain'])
on conflict (id) do nothing;

create policy "Public read public-media" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-media');

create policy "Editors upload public-media" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'public-media'
    and public.has_any_role(array['super_admin','club_admin','content_editor'])
  );

create policy "Admins upload member-documents" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'member-documents'
    and public.has_any_role(array['super_admin','club_admin'])
  );
