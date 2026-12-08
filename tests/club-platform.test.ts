import { describe, expect, it } from "vitest";
import { ADMIN_ROLES, evaluateAccess } from "@/lib/auth/guards";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import {
  computeAchievementStats,
  computeOlympicMedalTally,
  filterAchievements,
  getConfirmedNextEvent,
  isArticlePublishedAndLive,
  runPublicSearch,
  sanitizeAlumniForMemberDirectory,
} from "@/lib/data/computations";
import {
  SAMPLE_ACHIEVEMENTS,
  SAMPLE_ALUMNI,
  SAMPLE_ARTICLES,
  SAMPLE_EVENTS,
  SAMPLE_OLYMPIC_EDITIONS,
  SAMPLE_RESULTS,
  SAMPLE_TEAMS,
  VERIFIED_LEADERSHIP_TERMS,
} from "@/lib/data/sample-store";
import { isAllowedUniversityEmail, signupSchema } from "@/lib/validation/schemas";

describe("Authentication, Approval Gate & RBAC", () => {
  it("validates university email domain allowlist", () => {
    expect(isAllowedUniversityEmail("student@universalai.in", ["universalai.in"])).toBe(true);
    expect(isAllowedUniversityEmail("student@gmail.com", ["universalai.in"])).toBe(false);
  });

  it("rejects mismatched passwords in signup schema", () => {
    const res = signupSchema.safeParse({
      full_name: "Test Student",
      email: "test@universalai.in",
      student_id: "UAI2026-01",
      academic_year: "2026-27",
      department: "AI",
      self_declared_club_role: "President", // informational only
      password: "Password123",
      confirm_password: "DifferentPassword",
    });
    expect(res.success).toBe(false);
  });

  it("blocks unauthenticated, pending, and rejected users from portal and admin", () => {
    expect(evaluateAccess(null, []).status).toBe(401);
    expect(evaluateAccess({ approval_status: "pending" }, ["member"]).status).toBe(403);
    expect(evaluateAccess({ approval_status: "rejected" }, ["super_admin"], ADMIN_ROLES).status).toBe(403);
  });

  it("blocks approved regular members from admin endpoints", () => {
    const decision = evaluateAccess(
      { approval_status: "approved" },
      ["member"],
      ADMIN_ROLES,
    );
    expect(decision.ok).toBe(false);
    expect(decision.status).toBe(403);
  });

  it("allows approved elevated roles only for their permitted scope", () => {
    expect(
      evaluateAccess(
        { approval_status: "approved" },
        ["content_editor"],
        ["super_admin", "content_editor"],
      ).ok,
    ).toBe(true);
    expect(
      evaluateAccess(
        { approval_status: "approved" },
        ["content_editor"],
        ["super_admin"],
      ).ok,
    ).toBe(false);
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000, 1000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000, 1001).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000, 1002).allowed).toBe(false);
  });
});

describe("Olympics Medal Tally & Tie-Break Computation", () => {
  it("computes medal tally dynamically and updates when a new result is entered", () => {
    const edition = SAMPLE_OLYMPIC_EDITIONS[0]!;
    const teams = SAMPLE_TEAMS.filter((t) => t.edition_id === edition.id);
    const initialResults = SAMPLE_RESULTS.filter((r) => r.edition_id === edition.id);

    const before = computeOlympicMedalTally(edition, teams, initialResults);
    const apexBefore = before.find((t) => t.team_name === "Apex House")!;
    const vanguardBefore = before.find((t) => t.team_name === "Vanguard House")!;
    expect(apexBefore.gold).toBe(1);
    expect(vanguardBefore.gold).toBe(1);

    // Entering a new Gold result for Vanguard updates tally & rank
    const after = computeOlympicMedalTally(edition, teams, [
      ...initialResults,
      {
        id: "new-result",
        edition_id: edition.id,
        event_id: "50000000-0000-4000-8000-000000000001",
        team_id: vanguardBefore.team_id,
        athlete_or_squad_name: "Vanguard Relay",
        placement: 1,
        medal: "gold",
        score_display: "42.1s",
        is_record: false,
        notes: null,
        is_sample: true,
      },
    ]);

    expect(after[0]!.team_name).toBe("Vanguard House");
    expect(after[0]!.gold).toBe(2);
    expect(after[0]!.rank).toBe(1);
  });

  it("supports configurable points_then_gold tie-break rule", () => {
    const teams = [
      { id: "t1", edition_id: "e1", name: "House A", slug: "a", color_hex: null, captain_name: null, is_sample: true },
      { id: "t2", edition_id: "e1", name: "House B", slug: "b", color_hex: null, captain_name: null, is_sample: true },
    ];
    const results = [
      // House A: 1 Gold = 5 pts
      { id: "r1", edition_id: "e1", event_id: "ev1", team_id: "t1", athlete_or_squad_name: "A1", placement: 1, medal: "gold" as const, score_display: null, is_record: false, notes: null, is_sample: true },
      // House B: 2 Silver = 6 pts
      { id: "r2", edition_id: "e1", event_id: "ev2", team_id: "t2", athlete_or_squad_name: "B1", placement: 2, medal: "silver" as const, score_display: null, is_record: false, notes: null, is_sample: true },
      { id: "r3", edition_id: "e1", event_id: "ev3", team_id: "t2", athlete_or_squad_name: "B2", placement: 2, medal: "silver" as const, score_display: null, is_record: false, notes: null, is_sample: true },
    ];

    const goldFirst = computeOlympicMedalTally(
      { tie_break_rule: "gold_first", points_config: { gold: 5, silver: 3, bronze: 1 } },
      teams,
      results,
    );
    expect(goldFirst[0]!.team_id).toBe("t1");

    const pointsFirst = computeOlympicMedalTally(
      { tie_break_rule: "points_then_gold", points_config: { gold: 5, silver: 3, bronze: 1 } },
      teams,
      results,
    );
    expect(pointsFirst[0]!.team_id).toBe("t2");
  });
});

describe("Achievements, Editorial, Search & Alumni Privacy", () => {
  it("computes achievement statistics and URL filters accurately", () => {
    const filtered = filterAchievements(SAMPLE_ACHIEVEMENTS, {
      level: "inter-university",
    });
    const stats = computeAchievementStats(filtered);
    expect(stats.totalHonours).toBe(filtered.length);
    expect(stats.interUniversityCount).toBe(filtered.length);
  });

  it("never surfaces unconfirmed future events as countdown targets", () => {
    const unconfirmedOnly = [
      {
        ...SAMPLE_EVENTS[0]!,
        is_date_confirmed: false,
        starts_at: "2099-01-01T00:00:00.000Z",
      },
    ];
    expect(getConfirmedNextEvent(unconfirmedOnly, new Date("2026-01-01T00:00:00Z"))).toBeNull();
  });

  it("respects scheduled and draft article publishing states", () => {
    const now = new Date("2026-12-08T12:00:00Z");
    expect(
      isArticlePublishedAndLive(
        { ...SAMPLE_ARTICLES[0]!, status: "draft" },
        now,
      ),
    ).toBe(false);
    expect(
      isArticlePublishedAndLive(
        { ...SAMPLE_ARTICLES[0]!, status: "published", published_at: "2027-01-01T00:00:00Z" },
        now,
      ),
    ).toBe(false);
    expect(isArticlePublishedAndLive(SAMPLE_ARTICLES[0]!, now)).toBe(true);
  });

  it("excludes unconsented alumni from public search and masks contact email until mentorship accepted", () => {
    const searchHits = runPublicSearch("Directory Only", {
      leadership: VERIFIED_LEADERSHIP_TERMS,
      alumni: SAMPLE_ALUMNI,
      achievements: SAMPLE_ACHIEVEMENTS,
      events: SAMPLE_EVENTS,
      editions: SAMPLE_OLYMPIC_EDITIONS,
      articles: SAMPLE_ARTICLES,
    });
    expect(searchHits.spotlights.length).toBe(0);

    const alumnus = SAMPLE_ALUMNI[0]!;
    const beforeAccept = sanitizeAlumniForMemberDirectory(alumnus, new Set());
    expect(beforeAccept.contact_email).toBeNull();

    const afterAccept = sanitizeAlumniForMemberDirectory(alumnus, new Set([alumnus.id]));
    expect(afterAccept.contact_email).toBe(alumnus.contact_email);
  });
});
