"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Trophy, Users, X } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import {
  computeAchievementStats,
  filterAchievements,
} from "@/lib/data/computations";
import type { AchievementRecord, MediaRecord, SportRecord } from "@/types/database";

export function AchievementsExplorer({
  achievements,
  sports,
  media,
}: {
  achievements: AchievementRecord[];
  sports: SportRecord[];
  media: MediaRecord[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sport = searchParams.get("sport") ?? "all";
  const year = searchParams.get("year") ?? "all";
  const level = searchParams.get("level") ?? "all";
  const category = searchParams.get("category") ?? "all";

  const [selectedTrophy, setSelectedTrophy] = useState<AchievementRecord | null>(
    null,
  );

  const years = useMemo(
    () =>
      Array.from(new Set(achievements.map((a) => a.academic_year))).sort((a, b) =>
        b.localeCompare(a),
      ),
    [achievements],
  );

  const filtered = useMemo(
    () => filterAchievements(achievements, { sport, year, level, category }),
    [achievements, sport, year, level, category],
  );

  const stats = useMemo(() => computeAchievementStats(filtered), [filtered]);

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const mediaById = useMemo(
    () => new Map(media.map((m) => [m.id, m])),
    [media],
  );

  return (
    <div>
      {/* Computed Statistics Strip */}
      <section className="border-b border-chalk/15 bg-night py-10 text-chalk">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:grid-cols-3 lg:grid-cols-6 sm:px-6 lg:px-8">
          {[
            { label: "Displayed Honours", value: stats.totalHonours },
            { label: "Team Titles", value: stats.teamHonours },
            { label: "Individual Honours", value: stats.individualHonours },
            { label: "Special Awards", value: stats.awardsCount },
            { label: "Inter-University", value: stats.interUniversityCount },
            { label: "Sports Represented", value: stats.sportsRepresented },
          ].map((stat) => (
            <div key={stat.label} className="border-l-2 border-brass pl-3">
              <div className="font-display text-4xl font-extrabold text-brass">
                {stat.value}
              </div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-chalk/70">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* URL-Synced Filter Bar */}
      <section className="border-b border-night/15 bg-chalk-paper py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 sm:grid-cols-2 lg:grid-cols-5 sm:px-6 lg:px-8">
          <div>
            <label
              htmlFor="filter-sport"
              className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate"
            >
              Sport
            </label>
            <select
              id="filter-sport"
              value={sport}
              onChange={(e) => updateFilter("sport", e.target.value)}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm text-night"
            >
              <option value="all">All Sports</option>
              {sports.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-year"
              className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate"
            >
              Academic Year
            </label>
            <select
              id="filter-year"
              value={year}
              onChange={(e) => updateFilter("year", e.target.value)}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm text-night"
            >
              <option value="all">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-level"
              className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate"
            >
              Competition Level
            </label>
            <select
              id="filter-level"
              value={level}
              onChange={(e) => updateFilter("level", e.target.value)}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm text-night"
            >
              <option value="all">All Levels</option>
              <option value="inter-college">Inter-College</option>
              <option value="inter-university">Inter-University</option>
              <option value="state">State</option>
              <option value="national">National</option>
              <option value="international">International</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => updateFilter("category", e.target.value)}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm text-night"
            >
              <option value="all">All Categories</option>
              <option value="team">Team</option>
              <option value="individual">Individual</option>
              <option value="award">Award</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => router.replace(pathname, { scroll: false })}
              className="w-full border border-night bg-night px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:border-flare hover:text-night"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </section>

      {/* Trophy Room */}
      <section className="bg-chalk py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
                Interactive Trophy Room
              </span>
              <h2 className="mt-1 font-display text-4xl font-extrabold uppercase text-night">
                Silverware &amp; Distinctions ({filtered.length})
              </h2>
            </div>
            <p className="text-xs text-slate">
              Filters update the URL for direct sharing.
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="border border-dashed border-night/25 bg-chalk-paper p-10 text-center text-sm text-slate">
              No honours match these filter criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedTrophy(item)}
                  className="flex flex-col justify-between border border-night/15 bg-chalk-paper p-6 text-left transition-colors hover:border-brass"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-brass">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.placement}
                      </span>
                      <SampleBadge show={item.is_sample} />
                    </div>
                    <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-tight text-night">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate">
                      {item.sport_name} · {item.academic_year} ·{" "}
                      {item.competition_level}
                    </p>
                    <p className="mt-2 text-sm text-night/80">{item.event_name}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-night/10 pt-3 text-xs font-bold uppercase tracking-[0.12em] text-flare-ink">
                    <span>Open Story &amp; Squad</span>
                    <span>→</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Wall of Champions Ledger */}
      <section className="border-t border-night/15 bg-night py-16 text-chalk">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
            Wall of Champions
          </span>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-chalk">
            Verified &amp; Sample Roll
          </h2>

          <div className="mt-8 overflow-x-auto border border-chalk/15">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-chalk/15 bg-night-elevated text-[11px] uppercase tracking-[0.14em] text-brass">
                <tr>
                  <th className="px-4 py-3">Year</th>
                  <th className="px-4 py-3">Honour</th>
                  <th className="px-4 py-3">Sport</th>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Placement</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-chalk/10 last:border-b-0"
                  >
                    <td className="px-4 py-3 font-display text-xl font-bold text-chalk/85">
                      {item.academic_year}
                    </td>
                    <td className="px-4 py-3 font-semibold text-chalk">
                      <span className="mr-2">{item.title}</span>
                      <SampleBadge show={item.is_sample} variant="light" />
                    </td>
                    <td className="px-4 py-3 text-chalk/80">{item.sport_name}</td>
                    <td className="px-4 py-3 uppercase text-xs tracking-wider text-chalk/70">
                      {item.competition_level}
                    </td>
                    <td className="px-4 py-3 uppercase text-xs tracking-wider text-chalk/70">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 font-semibold text-brass">
                      {item.placement}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Trophy Detail Modal */}
      {selectedTrophy ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trophy-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-brass bg-chalk p-6 text-night sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-night/15 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-brass">
                    {selectedTrophy.placement}
                  </span>
                  <SampleBadge show={selectedTrophy.is_sample} />
                </div>
                <h3
                  id="trophy-modal-title"
                  className="mt-2 font-display text-4xl font-extrabold uppercase leading-none"
                >
                  {selectedTrophy.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrophy(null)}
                aria-label="Close trophy detail"
                className="border border-night/25 p-2 hover:border-flare hover:text-flare"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-xs uppercase tracking-[0.1em] text-slate sm:grid-cols-3">
              <div>
                <span className="block text-[10px]">Sport</span>
                <strong className="text-night">{selectedTrophy.sport_name}</strong>
              </div>
              <div>
                <span className="block text-[10px]">Academic Year</span>
                <strong className="text-night">{selectedTrophy.academic_year}</strong>
              </div>
              <div>
                <span className="block text-[10px]">Location</span>
                <strong className="text-night">
                  {selectedTrophy.location || "TBA"}
                </strong>
              </div>
            </div>

            {selectedTrophy.story ? (
              <p className="font-editorial mt-5 text-base leading-relaxed text-night/90">
                {selectedTrophy.story}
              </p>
            ) : null}

            {selectedTrophy.squad_members.length > 0 ? (
              <div className="mt-6 border-t border-night/15 pt-4">
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-night">
                  <Users className="h-4 w-4 text-brass" aria-hidden="true" />
                  Recorded Squad
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedTrophy.squad_members.map((member) => (
                    <li
                      key={`${member.name}-${member.role ?? ""}`}
                      className="border border-night/10 bg-chalk-paper px-3 py-2 text-sm"
                    >
                      <span className="font-semibold">{member.name}</span>
                      {member.role ? (
                        <span className="ml-2 text-xs text-slate">
                          · {member.role}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {selectedTrophy.trophy_media_ids.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {selectedTrophy.trophy_media_ids.map((mediaId) => {
                  const item = mediaById.get(mediaId);
                  if (!item) return null;
                  return (
                    <figure
                      key={item.id}
                      className="border border-night/15 bg-night text-chalk"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.public_url || "/placeholders/moment-track.svg"}
                        alt={item.alt_text}
                        className="aspect-[16/10] w-full object-cover"
                        style={{
                          objectPosition: `${item.focal_x}% ${item.focal_y}%`,
                        }}
                      />
                      <figcaption className="px-3 py-2 text-xs text-chalk/80">
                        {item.caption_event} ({item.caption_year})
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
