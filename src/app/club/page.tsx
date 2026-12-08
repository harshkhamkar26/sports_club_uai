import type { Metadata } from "next";
import Link from "next/link";
import { BatonLaneHorizontal, BatonTimelineSpine } from "@/components/motion/BatonLane";
import { PlaceholderNotice, SampleBadge } from "@/components/ui/SampleBadge";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "The Club",
  description:
    "Origin, vision, values, traditions, and institutional relationship of the Universal AI University Sports Club.",
};

export const dynamic = "force-dynamic";

export default async function ClubPage() {
  const data = await getPublicClubDataset();
  const { settings } = data;
  const presidents = data.leadership.filter((l) => l.role_type === "president");

  return (
    <div>
      <section className="bg-night py-16 text-chalk sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">
              Institutional Charter
            </span>
            <SampleBadge show={data.mode === "sample"} variant="light" />
          </div>
          <h1 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            Built To Outlast Graduation.
          </h1>
          <p className="font-editorial mt-5 max-w-3xl text-lg leading-relaxed text-chalk/85">
            “We don’t just play the game. We build the legacy.” — The Universal
            AI University Sports Club exists as an institutional home for
            student-athletes, alumni, and university sporting governance.
          </p>
        </div>
      </section>

      <BatonLaneHorizontal />

      <section className="bg-chalk py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
              Origin
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-night">
              Club Chronicle
            </h2>
            <p className="font-editorial mt-4 text-base leading-relaxed text-night/85">
              {settings.club_origin_story || (
                <PlaceholderNotice fieldLabel="verified club origin story" />
              )}
            </p>
          </div>
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Vision &amp; University Charter
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-night">
              University Relationship
            </h2>
            <p className="font-editorial mt-4 text-base leading-relaxed text-night/85">
              {settings.club_vision || (
                <PlaceholderNotice fieldLabel="club vision" />
              )}
            </p>
            <p className="font-editorial mt-4 text-base leading-relaxed text-slate">
              {settings.university_relationship || (
                <PlaceholderNotice fieldLabel="university relationship" />
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-night/15 bg-chalk-paper py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
              Core Principles
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-night">
              Club Values
            </h2>
            <div className="mt-6 space-y-5">
              {settings.club_values.map((val, i) => (
                <div
                  key={val.title}
                  className="border-l-2 border-night bg-chalk p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate">
                      0{i + 1}
                    </span>
                    <SampleBadge show={Boolean(val.is_sample)} />
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-night">
                    {val.title}
                  </h3>
                  <p className="font-editorial mt-2 text-sm leading-relaxed text-night/80">
                    {val.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Continuity Rituals
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-night">
              Club Traditions
            </h2>
            <div className="mt-6 space-y-5">
              {settings.club_traditions.map((trad) => (
                <div
                  key={trad.title}
                  className="border border-night/15 bg-chalk p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-extrabold uppercase text-night">
                      {trad.title}
                    </h3>
                    <SampleBadge show={Boolean(trad.is_sample)} />
                  </div>
                  <p className="font-editorial mt-2 text-sm leading-relaxed text-night/80">
                    {trad.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-chalk py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
                Evolution Timeline
              </span>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-night">
                The Baton Across Cohorts
              </h2>
            </div>
            <Link
              href="/legacy"
              className="text-xs font-bold uppercase tracking-[0.14em] text-night hover:text-flare-ink"
            >
              Full Leadership Profiles →
            </Link>
          </div>

          <div className="mt-10">
            <BatonTimelineSpine>
              <div className="space-y-8">
                {presidents.map((term) => (
                  <div
                    key={term.id}
                    className="relative border border-night/15 bg-chalk-paper p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[37px] top-7 h-3 w-3 bg-flare sm:-left-[43px]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-3xl font-extrabold text-flare-ink">
                        {term.tenure_label}
                      </span>
                      {term.is_current ? (
                        <span className="bg-night px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-chalk">
                          Current President
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-night">
                      {term.person_name}
                    </h3>
                    <p className="mt-2 text-sm text-slate">
                      {term.introduction ? (
                        term.introduction
                      ) : (
                        <PlaceholderNotice fieldLabel="cohort summary" />
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </BatonTimelineSpine>
          </div>
        </div>
      </section>
    </div>
  );
}
