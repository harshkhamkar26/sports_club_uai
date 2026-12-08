import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Trophy } from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { EventCountdown } from "@/components/home/EventCountdown";
import { BatonLaneHorizontal } from "@/components/motion/BatonLane";
import { PlaceholderNotice, SampleBadge } from "@/components/ui/SampleBadge";
import { TypographicPortrait } from "@/components/ui/TypographicPortrait";
import {
  computeAchievementStats,
  computeOlympicMedalTally,
  getConfirmedNextEvent,
} from "@/lib/data/computations";
import { getPublicClubDataset } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicClubDataset();

  // 2. Latest announcement strip
  const latestAnnouncement =
    data.articles.find((a) => a.is_pinned_announcement) ??
    data.articles.find((a) => a.category === "announcement") ??
    data.articles[0] ??
    null;

  // 3. Confirmed next event countdown
  const nextEvent = getConfirmedNextEvent(data.events);

  // 4. Active / latest Olympics edition + computed top-3 houses
  const activeEdition =
    data.editions.find((e) => e.id === data.settings.active_olympic_edition_id) ??
    data.editions.find((e) => e.status === "live") ??
    data.editions[0] ??
    null;

  const editionTeams = activeEdition
    ? data.teams.filter((t) => t.edition_id === activeEdition.id)
    : [];
  const editionResults = activeEdition
    ? data.results.filter((r) => r.edition_id === activeEdition.id)
    : [];
  const medalTally = activeEdition
    ? computeOlympicMedalTally(activeEdition, editionTeams, editionResults)
    : [];

  // 5. Featured achievements & computed club totals
  const stats = computeAchievementStats(data.achievements);
  const featuredAchievements = data.achievements
    .filter((a) => a.is_featured)
    .slice(0, 3);

  // 6. Leadership baton: Current President + Club Patron
  const currentPresident =
    data.leadership.find((l) => l.role_type === "president" && l.is_current) ??
    data.leadership.find((l) => l.role_type === "president");
  const patron = data.leadership.find((l) => l.role_type === "patron");

  // 7. Memories mosaic
  const mosaicMedia = data.media.slice(0, 4);

  // 8. Alumni spotlight
  const featuredAlumni = data.spotlights.slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: "Universal AI University Sports Club",
    slogan: "We don't just play the game. We build the legacy.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://sports-club-uai.vercel.app",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Full-Screen Hero */}
      <HeroSection />

      {/* 2. Latest Announcement Strip (hides if none exists) */}
      {latestAnnouncement ? (
        <section
          aria-label="Latest club announcement"
          className="border-b border-night/15 bg-chalk-paper"
        >
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-flare px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-night">
                Announcement
              </span>
              <SampleBadge show={latestAnnouncement.is_sample} />
              <p className="text-sm font-semibold text-night">
                {latestAnnouncement.title}
              </p>
            </div>
            <Link
              href={`/news/${latestAnnouncement.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-flare-ink hover:underline"
            >
              Read Dispatch
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : null}

      {/* 3. Next Event with Countdown (only renders countdown when confirmed date exists) */}
      {nextEvent && nextEvent.is_date_confirmed && nextEvent.starts_at ? (
        <section className="border-b border-night/15 bg-chalk py-14 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
                  Next Confirmed Fixture
                </span>
                <SampleBadge show={nextEvent.is_sample} />
              </div>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-night sm:text-5xl">
                {nextEvent.title}
              </h2>
              <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-night" aria-hidden="true" />
                  {new Date(nextEvent.starts_at).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                {nextEvent.venue ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-night" aria-hidden="true" />
                    {nextEvent.venue}
                  </span>
                ) : null}
              </div>
              {nextEvent.description ? (
                <p className="font-editorial mt-3 max-w-2xl text-base text-night/80">
                  {nextEvent.description}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-5">
              <EventCountdown targetIso={nextEvent.starts_at} />
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Olympics Feature Chapter (Night) */}
      {activeEdition ? (
        <section className="bg-night py-20 text-chalk">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-flare">
                    UAI Sports Olympics · Flagship Edition
                  </span>
                  <SampleBadge show={activeEdition.is_sample} variant="light" />
                </div>
                <h2 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
                  {activeEdition.title}
                </h2>
                {activeEdition.theme_tagline ? (
                  <p className="font-editorial mt-4 text-lg text-chalk/80">
                    {activeEdition.theme_tagline}
                  </p>
                ) : null}
                <p className="mt-4 border-l-2 border-brass pl-4 text-xs leading-relaxed text-chalk/70">
                  <strong>Ranking rule:</strong> {activeEdition.tie_break_description}
                </p>
                <div className="mt-7">
                  <Link
                    href={`/olympics/${activeEdition.year}`}
                    className="inline-flex items-center gap-2 bg-flare px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-night hover:bg-chalk"
                  >
                    Enter Edition Hub
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="border border-chalk/15 bg-night-elevated p-6">
                  <div className="flex items-center justify-between border-b border-chalk/15 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-brass">
                      Computed House Standings
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.12em] text-chalk/60">
                      Status: {activeEdition.status}
                    </span>
                  </div>

                  {medalTally.length > 0 ? (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-chalk/15 text-[11px] uppercase tracking-[0.14em] text-chalk/60">
                            <th className="py-2 pr-3">Rank</th>
                            <th className="py-2 pr-3">House</th>
                            <th className="py-2 px-2 text-right text-brass">G</th>
                            <th className="py-2 px-2 text-right">S</th>
                            <th className="py-2 px-2 text-right">B</th>
                            <th className="py-2 pl-2 text-right">Pts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {medalTally.slice(0, 4).map((row) => (
                            <tr
                              key={row.team_id}
                              className="border-b border-chalk/10 last:border-b-0"
                            >
                              <td className="py-3 pr-3 font-display text-2xl font-bold text-flare">
                                0{row.rank}
                              </td>
                              <td className="py-3 pr-3 font-semibold text-chalk">
                                <span className="inline-flex items-center gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="inline-block h-2.5 w-2.5"
                                    style={{
                                      backgroundColor: row.color_hex || "#FF4A1C",
                                    }}
                                  />
                                  {row.team_name}
                                </span>
                              </td>
                              <td className="px-2 py-3 text-right font-display text-xl font-bold text-brass">
                                {row.gold}
                              </td>
                              <td className="px-2 py-3 text-right font-display text-xl font-bold">
                                {row.silver}
                              </td>
                              <td className="px-2 py-3 text-right font-display text-xl font-bold">
                                {row.bronze}
                              </td>
                              <td className="py-3 pl-2 text-right font-display text-xl font-bold text-chalk/85">
                                {row.total_points}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-chalk/65">
                      No official results entered for this edition yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. Featured Achievements (Chalk + Brass) */}
      {featuredAchievements.length > 0 ? (
        <section className="border-b border-night/15 bg-chalk py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 border-b border-night/15 pb-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
                  Trophy Room · Computed Ledger
                </span>
                <h2 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none text-night sm:text-6xl">
                  Honours Earned On Record
                </h2>
              </div>
              <div className="grid grid-cols-3 gap-4 lg:col-span-5">
                <div className="border-l-2 border-brass pl-3">
                  <div className="font-display text-4xl font-extrabold text-night">
                    {stats.totalHonours}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-slate">
                    Stored Honours
                  </div>
                </div>
                <div className="border-l-2 border-brass pl-3">
                  <div className="font-display text-4xl font-extrabold text-night">
                    {stats.interUniversityCount}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-slate">
                    Inter-University
                  </div>
                </div>
                <div className="border-l-2 border-brass pl-3">
                  <div className="font-display text-4xl font-extrabold text-night">
                    {stats.sportsRepresented}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-slate">
                    Disciplines
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {featuredAchievements.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border border-night/15 bg-chalk-paper p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brass">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.placement}
                      </span>
                      <SampleBadge show={item.is_sample} />
                    </div>
                    <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-tight text-night">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate">
                      {item.sport_name ?? "Sport"} · {item.academic_year} ·{" "}
                      {item.competition_level}
                    </p>
                    {item.story ? (
                      <p className="font-editorial mt-3 text-sm leading-relaxed text-night/80">
                        {item.story}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-6 border-t border-night/10 pt-3">
                    <Link
                      href={`/achievements?sport=${encodeURIComponent(item.sport_slug ?? "all")}`}
                      className="text-xs font-bold uppercase tracking-[0.12em] text-night hover:text-flare-ink"
                    >
                      Inspect in Trophy Room →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. Leadership Baton: Current President, Club Patron & Link to Timeline */}
      {currentPresident || patron ? (
        <section className="bg-chalk-paper py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <BatonLaneHorizontal label="Chapter 06 · The Leadership Baton" />

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.95] text-night sm:text-6xl">
                  Stewardship Passes Cleanly.
                </h2>
                <p className="font-editorial mt-4 text-base leading-relaxed text-night/80">
                  Since 2022, each presidential cohort has carried the club’s
                  standards forward—supported by our Club Patron and preserved in
                  the permanent timeline.
                </p>
                <div className="mt-6">
                  <Link
                    href="/legacy"
                    className="inline-flex items-center gap-2 bg-night px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-chalk hover:bg-flare hover:text-night"
                  >
                    Explore 2022–Present Timeline
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                {currentPresident ? (
                  <div className="border border-night/15 bg-chalk p-5">
                    <TypographicPortrait
                      name={currentPresident.person_name}
                      subtitle={`President · ${currentPresident.tenure_label}`}
                      imageUrl={currentPresident.portrait_url}
                      tone="night"
                      aspect="aspect-[4/3]"
                    />
                    <div className="mt-4">
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-flare-ink">
                        Current Club President
                      </span>
                      <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-night">
                        {currentPresident.person_name}
                      </h3>
                      <div className="mt-2">
                        {currentPresident.introduction ? (
                          <p className="font-editorial text-sm text-night/80">
                            {currentPresident.introduction}
                          </p>
                        ) : (
                          <PlaceholderNotice fieldLabel="tenure introduction" />
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}

                {patron ? (
                  <div className="border border-brass/50 bg-night p-5 text-chalk">
                    <TypographicPortrait
                      name={patron.person_name}
                      subtitle="Club Patron"
                      imageUrl={patron.portrait_url}
                      tone="brass"
                      aspect="aspect-[4/3]"
                    />
                    <div className="mt-4">
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brass">
                        Club Patron
                      </span>
                      <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-chalk">
                        {patron.person_name}
                      </h3>
                      <div className="mt-2">
                        {patron.introduction ? (
                          <p className="font-editorial text-sm text-chalk/80">
                            {patron.introduction}
                          </p>
                        ) : (
                          <PlaceholderNotice fieldLabel="patron citation" dark />
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 7. Memories Mosaic */}
      {mosaicMedia.length > 0 ? (
        <section className="border-t border-night/15 bg-night py-20 text-chalk">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
                  Visual Archive · Focal-Point Curated
                </span>
                <h2 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none text-chalk">
                  Moments In Motion
                </h2>
              </div>
              <Link
                href="/moments"
                className="text-xs font-bold uppercase tracking-[0.14em] text-flare hover:underline"
              >
                Open Full Gallery →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
              {mosaicMedia.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/moments?category=${item.category}`}
                  className={`group border border-chalk/15 bg-night-elevated ${
                    idx === 0 || idx === 3 ? "lg:col-span-7" : "lg:col-span-5"
                  }`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.public_url || "/placeholders/moment-track.svg"}
                      alt={item.alt_text}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      style={{
                        objectPosition: `${item.focal_x}% ${item.focal_y}%`,
                      }}
                    />
                    <div className="absolute left-3 top-3 flex gap-2">
                      <SampleBadge show={item.is_sample} variant="flare" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                    <span className="font-semibold text-chalk">
                      {item.caption_event}
                    </span>
                    <span className="font-display text-lg font-bold text-brass">
                      {item.caption_year}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 8. Alumni Spotlight */}
      {featuredAlumni.length > 0 ? (
        <section className="bg-chalk py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-night/15 pb-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
                  Alumni Connect · Publicly Consented Spotlights
                </span>
                <h2 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none text-night">
                  After The Final Whistle
                </h2>
              </div>
              <Link
                href="/alumni"
                className="text-xs font-bold uppercase tracking-[0.14em] text-night hover:text-flare-ink"
              >
                Read All Spotlights →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {featuredAlumni.map((alum) => (
                <article
                  key={alum.id}
                  className="grid grid-cols-1 gap-5 border border-night/15 bg-chalk-paper p-6 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <TypographicPortrait
                      name={alum.full_name}
                      subtitle={`Class of ${alum.graduation_year}`}
                      tone="chalk"
                      aspect="aspect-square"
                    />
                  </div>
                  <div className="flex flex-col justify-between sm:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <SampleBadge show={alum.is_sample} />
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate">
                          {alum.former_club_role ?? "Former Athlete"}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-3xl font-extrabold uppercase text-night">
                        {alum.full_name}
                      </h3>
                      {alum.designation || alum.company ? (
                        <p className="mt-1 text-sm font-medium text-night/80">
                          {[alum.designation, alum.company].filter(Boolean).join(" · ")}
                        </p>
                      ) : null}
                      {alum.advice_post ? (
                        <blockquote className="font-editorial mt-3 border-l-2 border-flare pl-3 text-sm italic text-night/85">
                          “{alum.advice_post}”
                        </blockquote>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
