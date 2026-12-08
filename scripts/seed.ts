try {
  process.loadEnvFile?.(".env.local");
} catch {
  // Rely on environment variables already loaded
}
import { createSupabaseAdminClient } from "../src/lib/supabase/admin";
import {
  SAMPLE_ACHIEVEMENTS,
  SAMPLE_ARTICLES,
  SAMPLE_EVENTS,
  SAMPLE_MEDIA,
  SAMPLE_OLYMPIC_EDITIONS,
  SAMPLE_RESULTS,
  SAMPLE_SITE_SETTINGS,
  SAMPLE_SPORTS,
  SAMPLE_TEAMS,
  VERIFIED_LEADERSHIP_TERMS,
} from "../src/lib/data/sample-store";

async function seed() {
  const supabase = createSupabaseAdminClient();

  console.log("Seeding verified leadership roster...");
  const { error: leadErr } = await supabase.from("leadership_terms").upsert(
    VERIFIED_LEADERSHIP_TERMS.map(({ portrait_url: _p, ...rest }) => ({
      ...rest,
      portrait_media_id: null,
    })),
    { onConflict: "id" },
  );
  if (leadErr) throw leadErr;

  console.log("Seeding sample sports...");
  const { error: sportsErr } = await supabase
    .from("sports")
    .upsert(SAMPLE_SPORTS, { onConflict: "id" });
  if (sportsErr) throw sportsErr;

  console.log("Seeding sample Olympic editions...");
  const { error: edErr } = await supabase
    .from("olympic_editions")
    .upsert(SAMPLE_OLYMPIC_EDITIONS, { onConflict: "id" });
  if (edErr) throw edErr;

  console.log("Seeding sample site settings...");
  const { error: settingsErr } = await supabase
    .from("site_settings")
    .upsert(SAMPLE_SITE_SETTINGS, { onConflict: "id" });
  if (settingsErr) throw settingsErr;

  console.log("Seeding sample teams...");
  const { error: teamsErr } = await supabase
    .from("teams")
    .upsert(SAMPLE_TEAMS, { onConflict: "id" });
  if (teamsErr) throw teamsErr;

  console.log("Seeding sample media...");
  const { error: mediaErr } = await supabase
    .from("media")
    .upsert(SAMPLE_MEDIA, { onConflict: "id" });
  if (mediaErr) throw mediaErr;

  console.log("Seeding sample events...");
  const { error: eventsErr } = await supabase.from("events").upsert(
    SAMPLE_EVENTS.map(({ sport_name: _sn, ...rest }) => rest),
    { onConflict: "id" },
  );
  if (eventsErr) throw eventsErr;

  console.log("Seeding sample achievements...");
  const { error: achErr } = await supabase.from("achievements").upsert(
    SAMPLE_ACHIEVEMENTS.map(({ sport_name: _sn, sport_slug: _ss, ...rest }) => rest),
    { onConflict: "id" },
  );
  if (achErr) throw achErr;

  console.log("Seeding sample Olympic results...");
  const { error: resErr } = await supabase.from("results").upsert(
    SAMPLE_RESULTS.map(({ event_title: _et, sport_name: _sn, team_name: _tn, ...rest }) => rest),
    { onConflict: "id" },
  );
  if (resErr) throw resErr;

  console.log("Seeding sample articles...");
  const { error: artErr } = await supabase.from("articles").upsert(
    SAMPLE_ARTICLES.map(({ author_name: _an, ...rest }) => rest),
    { onConflict: "id" },
  );
  if (artErr) throw artErr;

  console.log("Seed completed successfully. All sample rows carry is_sample=true.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
