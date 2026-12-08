import Link from "next/link";
import { Award, Calendar, Flame, MapPin, Medal } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { computeOlympicMedalTally } from "@/lib/data/computations";
import type {
  EventRecord,
  MediaRecord,
  OlympicEditionRecord,
  OlympicResultRecord,
  OlympicTeamRecord,
} from "@/types/database";

export function OlympicsEditionView({
  edition,
  allEditions,
  teams,
  fixtures,
  results,
  gallery,
}: {
  edition: OlympicEditionRecord;
  allEditions: OlympicEditionRecord[];
  teams: OlympicTeamRecord[];
  fixtures: EventRecord[];
  results: OlympicResultRecord[];
  gallery: MediaRecord[];
}) {
  const tally = computeOlympicMedalTally(edition, teams, results);
  const sportsList = Array.from(
    new Set([
      ...fixtures.map((f) => f.sport_name).filter(Boolean),
      ...results.map((r) => r.sport_name).filter(Boolean),
    ]),
  ) as string[];
  const recordResults = results.filter((r) => r.is_record);

  return (
    <div className="bg-night text-chalk">
      {/* Event-Site Header Banner with Independent Identity (NO Olympic Rings) */}
      <section className="border-b border-chalk/15 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-chalk/15 pb-6">
            <div className="flex items-center gap-3">
              {/* Distinct UAI Sports Olympics Track-Lane Emblem (4 vertical bars, never rings) */}
              <svg
                width="36"
                height="28"
                viewBox="0 0 36 28"
                fill="none"
                aria-hidden="true"
              >
                <rect x="0" y="4" width="6" height="24" fill="#FF4A1C" />
                <rect x="10" y="0" width="6" height="28" fill="#F3EFE6" />
                <rect x="20" y="8" width="6" height="20" fill="#B8975A" />
                <rect x="30" y="12" width="6" height="16" fill="#5C6270" />
              </svg>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-brass">
                UAI Sports Olympics · Official Event Hub
              </span>
              <SampleBadge show={edition.is_sample} variant="flare" />
            </div>

            {/* Edition Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-chalk/60">
                Edition:
              </span>
              {allEditions.map((ed) => (
                <Link
                  key={ed.id}
                  href={`/olympics/${ed.year}`}
                  className={`border px-3 py-1.5 font-display text-lg font-bold tracking-wide transition-colors ${
                    ed.year === edition.year
                      ? "border-flare bg-flare text-night"
                      : "border-chalk/25 text-chalk hover:border-brass hover:text-brass"
                  }`}
                >
                  {ed.year}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-flare">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Status: {edition.status}
              </span>
              <h1 className="mt-2 font-display text-6xl font-extrabold uppercase leading-[0.9] sm:text-7xl lg:text-8xl">
                {edition.title}
              </h1>
              {edition.theme_tagline ? (
                <p className="font-editorial mt-4 text-xl text-chalk/85">
                  {edition.theme_tagline}
                </p>
              ) : null}
            </div>

            <div className="border-l-2 border-brass pl-5 lg:col-span-4">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-brass">
                Opening Ceremony
              </div>
              <p className="mt-1 text-sm font-semibold text-chalk">
                {edition.opening_ceremony_at
                  ? new Date(edition.opening_ceremony_at).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "short", year: "numeric" },
                    )
                  : "Date to be confirmed"}
              </p>
              {edition.opening_ceremony_notes ? (
                <p className="font-editorial mt-2 text-sm text-chalk/75">
                  {edition.opening_ceremony_notes}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Computed Medal Tally & Leaderboard */}
      <section className="border-b border-chalk/15 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
                Computed Directly From Entered Results
              </span>
              <h2 className="mt-2 font-display text-5xl font-extrabold uppercase">
                Medal Tally &amp; Leaderboard
              </h2>
            </div>
            <div className="max-w-md border border-brass/40 bg-night-elevated px-4 py-3 text-xs leading-relaxed text-chalk/80">
              <strong className="uppercase tracking-[0.12em] text-brass">
                Stated Tie-Break Rule ({edition.tie_break_rule}):{" "}
              </strong>
              {edition.tie_break_description}
            </div>
          </div>

          <div className="mt-8 overflow-x-auto border border-chalk/15 bg-night-elevated">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-chalk/15 text-[11px] uppercase tracking-[0.14em] text-chalk/65">
                <tr>
                  <th className="px-4 py-3.5">Rank</th>
                  <th className="px-4 py-3.5">House / Team</th>
                  <th className="px-4 py-3.5 text-right text-brass">Gold</th>
                  <th className="px-4 py-3.5 text-right">Silver</th>
                  <th className="px-4 py-3.5 text-right">Bronze</th>
                  <th className="px-4 py-3.5 text-right">Total Medals</th>
                  <th className="px-4 py-3.5 text-right">Points</th>
                </tr>
              </thead>
              <tbody>
                {tally.map((row) => (
                  <tr
                    key={row.team_id}
                    className="border-b border-chalk/10 last:border-b-0"
                  >
                    <td className="px-4 py-4 font-display text-3xl font-extrabold text-flare">
                      0{row.rank}
                    </td>
                    <td className="px-4 py-4 font-semibold text-chalk">
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="inline-block h-3 w-3"
                          style={{ backgroundColor: row.color_hex || "#FF4A1C" }}
                        />
                        {row.team_name}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-display text-2xl font-bold text-brass">
                      {row.gold}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-2xl font-bold">
                      {row.silver}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-2xl font-bold">
                      {row.bronze}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-2xl font-bold text-chalk/85">
                      {row.total_medals}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-2xl font-bold text-flare">
                      {row.total_points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Participating Houses & Sports */}
      <section className="border-b border-chalk/15 bg-night-elevated py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Competing Houses
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Teams &amp; Captains
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {teams.map((team) => (
                <div
                  key={team.id}
                  className="border border-chalk/15 bg-night p-5"
                  style={{
                    borderLeftWidth: "4px",
                    borderLeftColor: team.color_hex || "#FF4A1C",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-3xl font-extrabold uppercase">
                      {team.name}
                    </h3>
                    <SampleBadge show={team.is_sample} variant="light" />
                  </div>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-chalk/65">
                    Captain: {team.captain_name || "TBA"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Disciplines
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Sports On Program
            </h2>
            <ul className="mt-6 space-y-2">
              {sportsList.length > 0 ? (
                sportsList.map((sport) => (
                  <li
                    key={sport}
                    className="border border-chalk/15 bg-night px-4 py-3 text-sm font-semibold uppercase tracking-[0.1em]"
                  >
                    {sport}
                  </li>
                ))
              ) : (
                <li className="text-sm text-chalk/65">
                  Sports schedule pending confirmation.
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Schedule & Official Results */}
      <section className="border-b border-chalk/15 py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare">
              Fixtures &amp; Schedule
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Competition Schedule
            </h2>
            <div className="mt-6 space-y-4">
              {fixtures.map((fix) => (
                <div
                  key={fix.id}
                  className="border border-chalk/15 bg-night-elevated p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brass">
                      {fix.sport_name || "General"}
                    </span>
                    <SampleBadge show={fix.is_sample} variant="light" />
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-extrabold uppercase">
                    {fix.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-chalk/70">
                    {fix.starts_at ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {new Date(fix.starts_at).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    ) : null}
                    {fix.venue ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {fix.venue}
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Official Ledger
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Entered Results
            </h2>
            <div className="mt-6 overflow-x-auto border border-chalk/15 bg-night-elevated">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-chalk/15 text-[11px] uppercase tracking-[0.12em] text-chalk/65">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Athlete / Squad</th>
                    <th className="px-4 py-3">House</th>
                    <th className="px-4 py-3">Medal</th>
                    <th className="px-4 py-3">Mark</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((res) => (
                    <tr
                      key={res.id}
                      className="border-b border-chalk/10 last:border-b-0"
                    >
                      <td className="px-4 py-3 font-medium">
                        {res.event_title || "Fixture"}
                      </td>
                      <td className="px-4 py-3">
                        {res.athlete_or_squad_name}
                        {res.is_record ? (
                          <span className="ml-2 bg-flare px-1.5 py-0.5 text-[10px] font-bold uppercase text-night">
                            Record
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-chalk/80">{res.team_name}</td>
                      <td className="px-4 py-3 uppercase text-xs font-bold text-brass">
                        {res.medal}
                      </td>
                      <td className="px-4 py-3 text-chalk/80">
                        {res.score_display || `#${res.placement}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Best Performances, Individual Awards & Gallery */}
      <section className="border-b border-chalk/15 bg-night-elevated py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare">
              Meet Standards
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Best Performances &amp; Records
            </h2>
            <div className="mt-5 space-y-3">
              {recordResults.length > 0 ? (
                recordResults.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between border border-flare/40 bg-night p-4"
                  >
                    <div>
                      <div className="text-xs uppercase tracking-[0.12em] text-brass">
                        {rec.event_title}
                      </div>
                      <div className="mt-1 font-display text-2xl font-bold uppercase">
                        {rec.athlete_or_squad_name} · {rec.team_name}
                      </div>
                    </div>
                    <div className="font-display text-3xl font-extrabold text-flare">
                      {rec.score_display}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-chalk/65">
                  No new meet records flagged in this edition yet.
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Honours
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Individual Awards
            </h2>
            <div className="mt-5 space-y-3">
              {edition.individual_awards.length > 0 ? (
                edition.individual_awards.map((award) => (
                  <div
                    key={`${award.award}-${award.recipient}`}
                    className="flex items-start gap-3 border border-chalk/15 bg-night p-4"
                  >
                    <Medal
                      className="mt-1 h-5 w-5 shrink-0 text-brass"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[0.12em] text-brass">
                        {award.award}
                      </div>
                      <div className="mt-0.5 font-display text-2xl font-bold uppercase">
                        {award.recipient} — {award.team}
                      </div>
                      {award.detail ? (
                        <p className="text-xs text-chalk/70">{award.detail}</p>
                      ) : null}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-chalk/65">
                  Individual awards will be announced at closing ceremony.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Edition Gallery & Next Edition */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
                Edition Moments
              </span>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Games Gallery
              </h2>
            </div>
            <Link
              href="/moments?category=olympics"
              className="text-xs font-bold uppercase tracking-[0.14em] text-flare hover:underline"
            >
              All Olympics Moments →
            </Link>
          </div>

          {gallery.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item) => (
                <figure
                  key={item.id}
                  className="border border-chalk/15 bg-night-elevated"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.public_url || "/placeholders/moment-olympics.svg"}
                    alt={item.alt_text}
                    className="aspect-[16/10] w-full object-cover"
                    style={{
                      objectPosition: `${item.focal_x}% ${item.focal_y}%`,
                    }}
                  />
                  <figcaption className="flex items-center justify-between px-4 py-3 text-xs text-chalk/80">
                    <span>{item.caption_event}</span>
                    <span>{item.caption_year}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : null}

          {edition.next_edition_note ? (
            <div className="mt-12 flex items-start gap-4 border border-brass/50 bg-night-elevated p-6">
              <Award className="mt-0.5 h-6 w-6 shrink-0 text-brass" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-brass">
                  Next Edition Announcement
                </div>
                <p className="font-editorial mt-1 text-base text-chalk/85">
                  {edition.next_edition_note}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
