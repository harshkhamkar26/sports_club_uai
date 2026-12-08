import { z } from "zod";

export const signupSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().email("Enter a valid university email").toLowerCase(),
    student_id: z.string().trim().min(3, "Student ID is required").max(40),
    academic_year: z.string().trim().min(1, "Academic year is required").max(40),
    department: z.string().trim().min(2, "Department is required").max(80),
    self_declared_club_role: z.string().trim().max(80).optional().default(""),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  password: z.string().min(1, "Password is required"),
  remember_me: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
});

export const mediaRemovalRequestSchema = z.object({
  media_id: z.string().uuid("Invalid media reference"),
  requester_name: z.string().trim().min(2, "Your name is required").max(100),
  requester_email: z.string().trim().email("Valid email required").toLowerCase(),
  reason: z.string().trim().min(10, "Please explain why removal is requested").max(1000),
});

export const mentorshipRequestSchema = z.object({
  alumnus_id: z.string().uuid("Invalid alumnus selection"),
  goal: z.string().trim().min(5, "State your mentorship goal").max(160),
  message: z.string().trim().min(20, "Include a brief introduction and question").max(1200),
});

export const mentorshipResponseSchema = z.object({
  request_id: z.string().uuid(),
  decision: z.enum(["accepted", "declined"]),
  response_note: z.string().trim().max(600).optional().default(""),
});

export const alumniProfileUpdateSchema = z.object({
  graduation_year: z.coerce.number().int().min(2010).max(2035),
  former_club_role: z.string().trim().max(100).nullable().optional(),
  sports: z.array(z.string().trim().min(1).max(60)).max(12),
  company: z.string().trim().max(120).nullable().optional(),
  designation: z.string().trim().max(120).nullable().optional(),
  industry: z.string().trim().max(120).nullable().optional(),
  linkedin_url: z
    .string()
    .trim()
    .url("Must be a valid URL starting with https://")
    .nullable()
    .or(z.literal(""))
    .optional(),
  contact_email: z.string().trim().email("Valid email required").nullable().or(z.literal("")).optional(),
  achievements_summary: z.string().trim().max(1200).nullable().optional(),
  advice_post: z.string().trim().max(2000).nullable().optional(),
  mentorship_available: z.boolean(),
  public_spotlight_consent: z.boolean(),
  is_hidden: z.boolean(),
  visible_fields: z.object({
    company: z.boolean(),
    designation: z.boolean(),
    industry: z.boolean(),
    linkedin_url: z.boolean(),
    contact_email: z.boolean(),
  }),
});

export const articleInputSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  category: z.enum(["announcement", "match_report", "feature", "olympics", "alumni_story"]),
  excerpt: z.string().trim().min(10).max(400),
  body_mdx: z.string().trim().min(20).max(25000),
  cover_media_id: z.string().uuid().nullable().optional(),
  status: z.enum(["draft", "scheduled", "published", "archived"]),
  is_lead_story: z.boolean().default(false),
  is_pinned_announcement: z.boolean().default(false),
  published_at: z.string().datetime().nullable().optional(),
  visibility: z.enum(["public", "members_only"]).default("public"),
  is_sample: z.boolean().default(false),
});

export const olympicResultInputSchema = z.object({
  edition_id: z.string().uuid(),
  event_id: z.string().uuid(),
  team_id: z.string().uuid(),
  athlete_or_squad_name: z.string().trim().min(2).max(160),
  placement: z.coerce.number().int().min(1).max(64),
  medal: z.enum(["gold", "silver", "bronze", "none"]),
  score_display: z.string().trim().max(80).nullable().optional(),
  is_record: z.boolean().default(false),
  notes: z.string().trim().max(400).nullable().optional(),
  is_sample: z.boolean().default(false),
});

export const eventInputSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(140)
    .regex(/^[a-z0-9-]+$/),
  event_type: z.enum(["club_event", "tournament", "olympics_fixture", "announcement"]),
  sport_id: z.string().uuid().nullable().optional(),
  olympic_edition_id: z.string().uuid().nullable().optional(),
  starts_at: z.string().datetime().nullable().optional(),
  ends_at: z.string().datetime().nullable().optional(),
  is_date_confirmed: z.boolean().default(false),
  venue: z.string().trim().max(160).nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  visibility: z.enum(["public", "members_only"]).default("public"),
  is_featured_countdown: z.boolean().default(false),
  is_sample: z.boolean().default(false),
});

export const achievementInputSchema = z.object({
  title: z.string().trim().min(3).max(160),
  sport_id: z.string().uuid(),
  academic_year: z.string().trim().min(4).max(20),
  competition_level: z.enum([
    "inter-college",
    "inter-university",
    "state",
    "national",
    "international",
  ]),
  category: z.enum(["team", "individual", "award"]),
  placement: z.string().trim().min(1).max(80),
  event_name: z.string().trim().min(3).max(160),
  event_date: z.string().nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  story: z.string().trim().max(4000).nullable().optional(),
  squad_members: z
    .array(z.object({ name: z.string().trim().min(1), role: z.string().trim().optional() }))
    .default([]),
  is_featured: z.boolean().default(false),
  is_verified: z.boolean().default(false),
  is_sample: z.boolean().default(false),
});

export const memberApprovalSchema = z.object({
  profile_id: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  rejection_reason: z.string().trim().max(400).optional().default(""),
});

export const passBatonSchema = z.object({
  outgoing_term_id: z.string().uuid(),
  incoming_person_name: z.string().trim().min(2).max(120),
  incoming_profile_id: z.string().uuid().nullable().optional(),
  new_tenure_label: z.string().trim().min(2).max(40).default("Current"),
  start_year: z.coerce.number().int().min(2022).max(2100),
});

export const alumniInvitationSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  full_name: z.string().trim().min(2).max(120),
});

export const siteSettingsUpdateSchema = z.object({
  allowed_email_domains: z.array(z.string().trim().min(3)).min(1),
  max_open_mentorship_requests: z.coerce.number().int().min(1).max(20),
});

export function isAllowedUniversityEmail(email: string, allowedDomains: string[]): boolean {
  const parts = email.toLowerCase().trim().split("@");
  if (parts.length !== 2 || !parts[1]) return false;
  const domain = parts[1];
  return allowedDomains.some((allowed) => domain === allowed.toLowerCase().trim());
}
