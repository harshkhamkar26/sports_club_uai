export type RoleSlug =
  | "super_admin"
  | "club_admin"
  | "president"
  | "alumni_manager"
  | "content_editor"
  | "member"
  | "alumni";

export type ApprovalStatus = "pending" | "approved" | "rejected";
export type AccountType = "student" | "alumni";

export type CompetitionLevel =
  | "inter-college"
  | "inter-university"
  | "state"
  | "national"
  | "international";

export type AchievementCategory = "team" | "individual" | "award";

export type MediaCategory =
  | "victories"
  | "tournaments"
  | "training"
  | "behind_the_scenes"
  | "celebrations"
  | "olympics"
  | "club_events"
  | "past_leadership";

export type TieBreakRule =
  | "gold_first"
  | "points_then_gold"
  | "total_medals_then_gold";

export type ArticleStatus = "draft" | "scheduled" | "published" | "archived";
export type ArticleCategory =
  | "announcement"
  | "match_report"
  | "feature"
  | "olympics"
  | "alumni_story";

export type MentorshipStatus = "pending" | "accepted" | "declined" | "withdrawn";

export interface ProfileRecord {
  id: string;
  account_type: AccountType;
  full_name: string;
  email: string;
  student_id: string | null;
  academic_year: string | null;
  department: string | null;
  self_declared_club_role: string | null;
  approval_status: ApprovalStatus;
  rejection_reason: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface SiteSettingsRecord {
  id: number;
  allowed_email_domains: string[];
  max_open_mentorship_requests: number;
  active_olympic_edition_id: string | null;
  club_origin_story: string | null;
  club_vision: string | null;
  club_values: { title: string; detail: string; is_sample?: boolean }[];
  club_traditions: { title: string; detail: string; is_sample?: boolean }[];
  university_relationship: string | null;
}

export interface LeadershipTermRecord {
  id: string;
  role_type: "president" | "patron" | "hall_of_fame";
  person_name: string;
  tenure_label: string;
  start_year: number | null;
  end_year: number | null;
  is_current: boolean;
  sort_order: number;
  profile_id: string | null;
  portrait_url: string | null;
  introduction: string | null;
  contributions: string | null;
  achievements_summary: string | null;
  tenure_memories: string | null;
  pronoun_confirmed: string | null;
  is_verified: boolean;
  is_sample: boolean;
}

export interface SportRecord {
  id: string;
  name: string;
  slug: string;
  category: string;
  is_active: boolean;
  is_sample: boolean;
}

export interface AchievementRecord {
  id: string;
  title: string;
  sport_id: string;
  sport_name?: string;
  sport_slug?: string;
  academic_year: string;
  competition_level: CompetitionLevel;
  category: AchievementCategory;
  placement: string;
  event_name: string;
  event_date: string | null;
  location: string | null;
  story: string | null;
  squad_members: { name: string; role?: string }[];
  trophy_media_ids: string[];
  is_featured: boolean;
  is_verified: boolean;
  is_sample: boolean;
}

export interface EventRecord {
  id: string;
  title: string;
  slug: string;
  event_type: "club_event" | "tournament" | "olympics_fixture" | "announcement";
  sport_id: string | null;
  sport_name?: string | null;
  olympic_edition_id: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_date_confirmed: boolean;
  venue: string | null;
  description: string | null;
  visibility: "public" | "members_only";
  is_featured_countdown: boolean;
  is_sample: boolean;
}

export interface OlympicEditionRecord {
  id: string;
  year: number;
  title: string;
  theme_tagline: string | null;
  status: "upcoming" | "live" | "completed" | "archived";
  opening_ceremony_at: string | null;
  closing_ceremony_at: string | null;
  opening_ceremony_notes: string | null;
  tie_break_rule: TieBreakRule;
  tie_break_description: string;
  points_config: { gold: number; silver: number; bronze: number };
  individual_awards: { award: string; recipient: string; team: string; detail?: string }[];
  next_edition_note: string | null;
  is_sample: boolean;
}

export interface OlympicTeamRecord {
  id: string;
  edition_id: string;
  name: string;
  slug: string;
  color_hex: string | null;
  captain_name: string | null;
  is_sample: boolean;
}

export interface OlympicResultRecord {
  id: string;
  edition_id: string;
  event_id: string;
  event_title?: string;
  sport_name?: string;
  team_id: string;
  team_name?: string;
  athlete_or_squad_name: string;
  placement: number;
  medal: "gold" | "silver" | "bronze" | "none";
  score_display: string | null;
  is_record: boolean;
  notes: string | null;
  is_sample: boolean;
}

export interface ComputedMedalRow {
  team_id: string;
  team_name: string;
  team_slug: string;
  color_hex: string | null;
  gold: number;
  silver: number;
  bronze: number;
  total_medals: number;
  total_points: number;
  rank: number;
}

export interface MediaRecord {
  id: string;
  storage_path: string;
  public_url: string | null;
  media_type: "image" | "video";
  title: string | null;
  alt_text: string;
  caption_event: string;
  caption_year: number;
  category: MediaCategory;
  focal_x: number;
  focal_y: number;
  video_captions_vtt_path: string | null;
  is_memory_of_the_month: boolean;
  olympic_edition_id: string | null;
  leadership_term_id: string | null;
  is_sample: boolean;
}

export interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  excerpt: string;
  body_mdx: string;
  cover_media_id: string | null;
  author_name?: string | null;
  status: ArticleStatus;
  is_lead_story: boolean;
  is_pinned_announcement: boolean;
  published_at: string | null;
  visibility: "public" | "members_only";
  is_sample: boolean;
}

export interface AlumniVisibleFields {
  company: boolean;
  designation: boolean;
  industry: boolean;
  linkedin_url: boolean;
  contact_email: boolean;
}

export interface AlumniProfileRecord {
  id: string;
  full_name: string;
  graduation_year: number;
  former_club_role: string | null;
  sports: string[];
  company: string | null;
  designation: string | null;
  industry: string | null;
  linkedin_url: string | null;
  contact_email: string | null;
  achievements_summary: string | null;
  advice_post: string | null;
  mentorship_available: boolean;
  public_spotlight_consent: boolean;
  is_spotlight_curated: boolean;
  is_hidden: boolean;
  visible_fields: AlumniVisibleFields;
  is_sample: boolean;
}

export interface MentorshipRequestRecord {
  id: string;
  requester_id: string;
  requester_name?: string;
  alumnus_id: string;
  alumnus_name?: string;
  goal: string;
  message: string;
  status: MentorshipStatus;
  response_note: string | null;
  created_at: string;
  responded_at: string | null;
  unlocked_contact_email?: string | null;
  unlocked_linkedin_url?: string | null;
}

export interface DocumentRecord {
  id: string;
  title: string;
  category: string;
  description: string | null;
  storage_path: string;
  mime_type: string;
  file_size_bytes: number;
  created_at: string;
  is_sample: boolean;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor_name?: string | null;
  action: string;
  target_table: string;
  target_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}
