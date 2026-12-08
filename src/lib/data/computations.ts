import type {
  AchievementRecord,
  AlumniProfileRecord,
  ArticleRecord,
  ComputedMedalRow,
  EventRecord,
  LeadershipTermRecord,
  OlympicEditionRecord,
  OlympicResultRecord,
  OlympicTeamRecord,
  TieBreakRule,
} from "@/types/database";

/**
 * Computes Olympic medal tally and deterministic leaderboard strictly from entered results.
 * Never reads hardcoded totals.
 */
export function computeOlympicMedalTally(
  edition: Pick<OlympicEditionRecord, "tie_break_rule" | "points_config">,
  teams: OlympicTeamRecord[],
  results: OlympicResultRecord[],
): ComputedMedalRow[] {
  const map = new Map<string, ComputedMedalRow>();

  for (const team of teams) {
    map.set(team.id, {
      team_id: team.id,
      team_name: team.name,
      team_slug: team.slug,
      color_hex: team.color_hex,
      gold: 0,
      silver: 0,
      bronze: 0,
      total_medals: 0,
      total_points: 0,
      rank: 0,
    });
  }

  const pts = edition.points_config ?? { gold: 5, silver: 3, bronze: 1 };

  for (const row of results) {
    const entry = map.get(row.team_id);
    if (!entry) continue;

    if (row.medal === "gold") {
      entry.gold += 1;
      entry.total_medals += 1;
      entry.total_points += pts.gold;
    } else if (row.medal === "silver") {
      entry.silver += 1;
      entry.total_medals += 1;
      entry.total_points += pts.silver;
    } else if (row.medal === "bronze") {
      entry.bronze += 1;
      entry.total_medals += 1;
      entry.total_points += pts.bronze;
    }
  }

  const rows = Array.from(map.values()).sort((a, b) =>
    compareMedalRows(a, b, edition.tie_break_rule),
  );

  let currentRank = 1;
  return rows.map((row, idx) => {
    if (idx > 0 && compareMedalRows(rows[idx - 1]!, row, edition.tie_break_rule) !== 0) {
      currentRank = idx + 1;
    }
    return { ...row, rank: currentRank };
  });
}

function compareMedalRows(
  a: Omit<ComputedMedalRow, "rank">,
  b: Omit<ComputedMedalRow, "rank">,
  rule: TieBreakRule,
): number {
  if (rule === "points_then_gold") {
    return (
      b.total_points - a.total_points ||
      b.gold - a.gold ||
      b.silver - a.silver ||
      b.bronze - a.bronze ||
      a.team_name.localeCompare(b.team_name)
    );
  }
  if (rule === "total_medals_then_gold") {
    return (
      b.total_medals - a.total_medals ||
      b.gold - a.gold ||
      b.silver - a.silver ||
      b.bronze - a.bronze ||
      a.team_name.localeCompare(b.team_name)
    );
  }
  // Default: gold_first
  return (
    b.gold - a.gold ||
    b.silver - a.silver ||
    b.bronze - a.bronze ||
    b.total_points - a.total_points ||
    a.team_name.localeCompare(b.team_name)
  );
}

export interface AchievementStats {
  totalHonours: number;
  teamHonours: number;
  individualHonours: number;
  awardsCount: number;
  interUniversityCount: number;
  sportsRepresented: number;
  distinctAcademicYears: number;
}

/**
 * Calculates statistics strictly from stored achievements records.
 */
export function computeAchievementStats(records: AchievementRecord[]): AchievementStats {
  const sportIds = new Set<string>();
  const years = new Set<string>();
  let teamHonours = 0;
  let individualHonours = 0;
  let awardsCount = 0;
  let interUniversityCount = 0;

  for (const item of records) {
    sportIds.add(item.sport_id);
    years.add(item.academic_year);
    if (item.category === "team") teamHonours += 1;
    if (item.category === "individual") individualHonours += 1;
    if (item.category === "award") awardsCount += 1;
    if (item.competition_level === "inter-university") interUniversityCount += 1;
  }

  return {
    totalHonours: records.length,
    teamHonours,
    individualHonours,
    awardsCount,
    interUniversityCount,
    sportsRepresented: sportIds.size,
    distinctAcademicYears: years.size,
  };
}

export function filterAchievements(
  records: AchievementRecord[],
  filters: {
    sport?: string;
    year?: string;
    level?: string;
    category?: string;
  },
): AchievementRecord[] {
  return records.filter((item) => {
    if (filters.sport && filters.sport !== "all" && item.sport_slug !== filters.sport && item.sport_id !== filters.sport) {
      return false;
    }
    if (filters.year && filters.year !== "all" && item.academic_year !== filters.year) {
      return false;
    }
    if (filters.level && filters.level !== "all" && item.competition_level !== filters.level) {
      return false;
    }
    if (filters.category && filters.category !== "all" && item.category !== filters.category) {
      return false;
    }
    return true;
  });
}

export function isArticlePublishedAndLive(article: ArticleRecord, now = new Date()): boolean {
  if (article.status !== "published") return false;
  if (!article.published_at) return true;
  return new Date(article.published_at).getTime() <= now.getTime();
}

export function getConfirmedNextEvent(events: EventRecord[], now = new Date()): EventRecord | null {
  const futureConfirmed = events
    .filter(
      (ev) =>
        ev.visibility === "public" &&
        ev.is_date_confirmed &&
        ev.starts_at &&
        new Date(ev.starts_at).getTime() > now.getTime(),
    )
    .sort((a, b) => {
      if (a.is_featured_countdown !== b.is_featured_countdown) {
        return a.is_featured_countdown ? -1 : 1;
      }
      return new Date(a.starts_at!).getTime() - new Date(b.starts_at!).getTime();
    });

  return futureConfirmed[0] ?? null;
}

export interface PublicSearchResults {
  people: LeadershipTermRecord[];
  spotlights: Pick<
    AlumniProfileRecord,
    "id" | "full_name" | "graduation_year" | "former_club_role" | "designation" | "company" | "is_sample"
  >[];
  achievements: AchievementRecord[];
  events: EventRecord[];
  editions: OlympicEditionRecord[];
  articles: ArticleRecord[];
}

/**
 * Public search never returns unconsented alumni, hidden alumni, or private student members.
 */
export function runPublicSearch(
  query: string,
  data: {
    leadership: LeadershipTermRecord[];
    alumni: AlumniProfileRecord[];
    achievements: AchievementRecord[];
    events: EventRecord[];
    editions: OlympicEditionRecord[];
    articles: ArticleRecord[];
  },
): PublicSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      people: [],
      spotlights: [],
      achievements: [],
      events: [],
      editions: [],
      articles: [],
    };
  }

  return {
    people: data.leadership.filter(
      (p) =>
        p.person_name.toLowerCase().includes(q) ||
        p.tenure_label.toLowerCase().includes(q) ||
        (p.introduction ?? "").toLowerCase().includes(q),
    ),
    spotlights: data.alumni
      .filter(
        (a) =>
          a.public_spotlight_consent &&
          a.is_spotlight_curated &&
          !a.is_hidden &&
          (a.full_name.toLowerCase().includes(q) ||
            (a.company ?? "").toLowerCase().includes(q) ||
            (a.former_club_role ?? "").toLowerCase().includes(q) ||
            a.sports.some((s) => s.toLowerCase().includes(q))),
      )
      .map(({ id, full_name, graduation_year, former_club_role, designation, company, is_sample }) => ({
        id,
        full_name,
        graduation_year,
        former_club_role,
        designation,
        company,
        is_sample,
      })),
    achievements: data.achievements.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.event_name.toLowerCase().includes(q) ||
        (a.sport_name ?? "").toLowerCase().includes(q) ||
        a.academic_year.includes(q),
    ),
    events: data.events.filter(
      (e) =>
        e.visibility === "public" &&
        (e.title.toLowerCase().includes(q) ||
          (e.venue ?? "").toLowerCase().includes(q) ||
          (e.description ?? "").toLowerCase().includes(q)),
    ),
    editions: data.editions.filter(
      (ed) =>
        ed.title.toLowerCase().includes(q) ||
        String(ed.year).includes(q) ||
        (ed.theme_tagline ?? "").toLowerCase().includes(q),
    ),
    articles: data.articles.filter(
      (art) =>
        art.visibility === "public" &&
        isArticlePublishedAndLive(art) &&
        (art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q)),
    ),
  };
}

/**
 * Masks alumni fields based on member directory visibility toggles and mentorship acceptance.
 */
export function sanitizeAlumniForMemberDirectory(
  alumnus: AlumniProfileRecord,
  acceptedAlumnusIds: Set<string>,
): AlumniProfileRecord {
  const hasAcceptedMentorship = acceptedAlumnusIds.has(alumnus.id);
  return {
    ...alumnus,
    company: alumnus.visible_fields.company ? alumnus.company : null,
    designation: alumnus.visible_fields.designation ? alumnus.designation : null,
    industry: alumnus.visible_fields.industry ? alumnus.industry : null,
    linkedin_url:
      hasAcceptedMentorship || alumnus.visible_fields.linkedin_url
        ? alumnus.linkedin_url
        : null,
    contact_email: hasAcceptedMentorship ? alumnus.contact_email : null,
  };
}
