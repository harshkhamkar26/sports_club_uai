import {
  SAMPLE_ACHIEVEMENTS,
  SAMPLE_ALUMNI,
  SAMPLE_ARTICLES,
  SAMPLE_DOCUMENTS,
  SAMPLE_EVENTS,
  SAMPLE_MEDIA,
  SAMPLE_OLYMPIC_EDITIONS,
  SAMPLE_RESULTS,
  SAMPLE_SITE_SETTINGS,
  SAMPLE_SPORTS,
  SAMPLE_TEAMS,
  VERIFIED_LEADERSHIP_TERMS,
} from "@/lib/data/sample-store";
import { isArticlePublishedAndLive } from "@/lib/data/computations";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  AchievementRecord,
  AlumniProfileRecord,
  ArticleRecord,
  DocumentRecord,
  EventRecord,
  LeadershipTermRecord,
  MediaRecord,
  OlympicEditionRecord,
  OlympicResultRecord,
  OlympicTeamRecord,
  SiteSettingsRecord,
  SportRecord,
} from "@/types/database";

export interface PublicClubDataset {
  mode: "supabase" | "sample";
  settings: SiteSettingsRecord;
  leadership: LeadershipTermRecord[];
  sports: SportRecord[];
  achievements: AchievementRecord[];
  events: EventRecord[];
  editions: OlympicEditionRecord[];
  teams: OlympicTeamRecord[];
  results: OlympicResultRecord[];
  media: MediaRecord[];
  articles: ArticleRecord[];
  spotlights: AlumniProfileRecord[];
}

export async function getPublicClubDataset(): Promise<PublicClubDataset> {
  if (!isSupabaseConfigured()) {
    return {
      mode: "sample",
      settings: SAMPLE_SITE_SETTINGS,
      leadership: VERIFIED_LEADERSHIP_TERMS,
      sports: SAMPLE_SPORTS,
      achievements: SAMPLE_ACHIEVEMENTS,
      events: SAMPLE_EVENTS.filter((e) => e.visibility === "public"),
      editions: SAMPLE_OLYMPIC_EDITIONS,
      teams: SAMPLE_TEAMS,
      results: SAMPLE_RESULTS,
      media: SAMPLE_MEDIA,
      articles: SAMPLE_ARTICLES.filter(
        (a) => a.visibility === "public" && isArticlePublishedAndLive(a),
      ),
      spotlights: SAMPLE_ALUMNI.filter(
        (a) => a.public_spotlight_consent && a.is_spotlight_curated && !a.is_hidden,
      ),
    };
  }

  try {
    const supabase = await createSupabaseServerClient();

    const [
      settingsRes,
      leadershipRes,
      sportsRes,
      achievementsRes,
      eventsRes,
      editionsRes,
      teamsRes,
      resultsRes,
      mediaRes,
      articlesRes,
      spotlightsRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("leadership_terms").select("*").order("sort_order", { ascending: true }),
      supabase.from("sports").select("*").order("name", { ascending: true }),
      supabase
        .from("achievements")
        .select("*, sports(name, slug)")
        .order("event_date", { ascending: false }),
      supabase
        .from("events")
        .select("*, sports(name)")
        .eq("visibility", "public")
        .order("starts_at", { ascending: true }),
      supabase.from("olympic_editions").select("*").order("year", { ascending: false }),
      supabase.from("teams").select("*").order("name", { ascending: true }),
      supabase
        .from("results")
        .select("*, teams(name), events(title, sports(name))")
        .order("placement", { ascending: true }),
      supabase.from("media").select("*").order("created_at", { ascending: false }),
      supabase
        .from("articles")
        .select("*")
        .eq("status", "published")
        .eq("visibility", "public")
        .order("published_at", { ascending: false }),
      supabase.from("public_alumni_spotlights").select("*"),
    ]);

    const rawSports = (sportsRes.data as SportRecord[] | null) ?? [];
    const rawAchievements = (achievementsRes.data as Array<Record<string, unknown>> | null) ?? [];
    const achievements: AchievementRecord[] = rawAchievements.map((row) => {
      const sportObj = row.sports as { name?: string; slug?: string } | null;
      return {
        ...(row as unknown as AchievementRecord),
        sport_name: sportObj?.name,
        sport_slug: sportObj?.slug,
      };
    });

    const rawEvents = (eventsRes.data as Array<Record<string, unknown>> | null) ?? [];
    const events: EventRecord[] = rawEvents.map((row) => {
      const sportObj = row.sports as { name?: string } | null;
      return {
        ...(row as unknown as EventRecord),
        sport_name: sportObj?.name ?? null,
      };
    });

    const rawResults = (resultsRes.data as Array<Record<string, unknown>> | null) ?? [];
    const results: OlympicResultRecord[] = rawResults.map((row) => {
      const teamObj = row.teams as { name?: string } | null;
      const eventObj = row.events as { title?: string; sports?: { name?: string } | null } | null;
      return {
        ...(row as unknown as OlympicResultRecord),
        team_name: teamObj?.name,
        event_title: eventObj?.title,
        sport_name: eventObj?.sports?.name,
      };
    });

    const rawMedia = (mediaRes.data as Array<Record<string, unknown>> | null) ?? [];
    const media: MediaRecord[] = rawMedia.map((row) => ({
      ...(row as unknown as MediaRecord),
    }));

    const rawArticles = ((articlesRes.data as ArticleRecord[] | null) ?? []).filter((a) =>
      isArticlePublishedAndLive(a),
    );

    const rawSpotlights = (spotlightsRes.data as Array<Record<string, unknown>> | null) ?? [];
    const spotlights: AlumniProfileRecord[] = rawSpotlights.map((row) => ({
      id: String(row.id),
      full_name: String(row.full_name ?? ""),
      graduation_year: Number(row.graduation_year ?? 2024),
      former_club_role: (row.former_club_role as string | null) ?? null,
      sports: Array.isArray(row.sports) ? (row.sports as string[]) : [],
      company: (row.company as string | null) ?? null,
      designation: (row.designation as string | null) ?? null,
      industry: (row.industry as string | null) ?? null,
      linkedin_url: null,
      contact_email: null,
      achievements_summary: (row.achievements_summary as string | null) ?? null,
      advice_post: (row.advice_post as string | null) ?? null,
      mentorship_available: false,
      public_spotlight_consent: true,
      is_spotlight_curated: true,
      is_hidden: false,
      visible_fields: {
        company: true,
        designation: true,
        industry: true,
        linkedin_url: false,
        contact_email: false,
      },
      is_sample: Boolean(row.is_sample),
    }));

    return {
      mode: "supabase",
      settings: (settingsRes.data as SiteSettingsRecord | null) ?? SAMPLE_SITE_SETTINGS,
      leadership:
        ((leadershipRes.data as LeadershipTermRecord[] | null) ?? []).length > 0
          ? (leadershipRes.data as LeadershipTermRecord[])
          : VERIFIED_LEADERSHIP_TERMS,
      sports: rawSports,
      achievements,
      events,
      editions: (editionsRes.data as OlympicEditionRecord[] | null) ?? [],
      teams: (teamsRes.data as OlympicTeamRecord[] | null) ?? [],
      results,
      media,
      articles: rawArticles,
      spotlights,
    };
  } catch {
    return {
      mode: "sample",
      settings: SAMPLE_SITE_SETTINGS,
      leadership: VERIFIED_LEADERSHIP_TERMS,
      sports: SAMPLE_SPORTS,
      achievements: SAMPLE_ACHIEVEMENTS,
      events: SAMPLE_EVENTS.filter((e) => e.visibility === "public"),
      editions: SAMPLE_OLYMPIC_EDITIONS,
      teams: SAMPLE_TEAMS,
      results: SAMPLE_RESULTS,
      media: SAMPLE_MEDIA,
      articles: SAMPLE_ARTICLES.filter(
        (a) => a.visibility === "public" && isArticlePublishedAndLive(a),
      ),
      spotlights: SAMPLE_ALUMNI.filter(
        (a) => a.public_spotlight_consent && a.is_spotlight_curated && !a.is_hidden,
      ),
    };
  }
}

export async function getSampleDocumentsFallback(): Promise<DocumentRecord[]> {
  return SAMPLE_DOCUMENTS;
}
