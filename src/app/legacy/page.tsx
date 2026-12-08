import type { Metadata } from "next";
import { BatonLaneHorizontal, BatonTimelineSpine } from "@/components/motion/BatonLane";
import { PlaceholderNotice } from "@/components/ui/SampleBadge";
import { TypographicPortrait } from "@/components/ui/TypographicPortrait";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Legacy & Leadership",
  description:
    "Presidential baton timeline (2022–Present), Club Patron Payal Singha, and Hall of Fame of the UAI Sports Club.",
};

export const dynamic = "force-dynamic";

export default async function LegacyPage() {
  const data = await getPublicClubDataset();
  const presidents = data.leadership
    .filter((l) => l.role_type === "president")
    .sort((a, b) => a.sort_order - b.sort_order);
  const patron = data.leadership.find((l) => l.role_type === "patron");
  const hallOfFame = data.leadership.filter((l) => l.role_type === "hall_of_fame");

  return (
    <div>
      {/* Header */}
      <section className="bg-night py-16 text-chalk sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-flare">
            Concept: The Baton · Verified Leadership Record
          </span>
          <h1 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            Every Tenure Passes One Baton Forward.
          </h1>
          <p className="font-editorial mt-5 max-w-3xl text-lg leading-relaxed text-chalk/85">
            Each president receives the stewardship of the Universal AI
            University Sports Club for one chapter, builds its institutional
            standard, and hands the lane over intact.
          </p>
        </div>
      </section>

      <BatonLaneHorizontal />

      {/* Distinguished Club Patron Section — strictly pronoun-neutral unless confirmed */}
      {patron ? (
        <section className="border-b border-night/15 bg-night py-16 text-chalk">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-4">
              <TypographicPortrait
                name={patron.person_name}
                subtitle="Club Patron"
                imageUrl={patron.portrait_url}
                tone="brass"
                aspect="aspect-[4/5]"
              />
            </div>
            <div className="lg:col-span-8">
              <span className="inline-block border border-brass/50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brass">
                Distinguished Institutional Patronage
              </span>
              <h2 className="mt-4 font-display text-5xl font-extrabold uppercase leading-none text-chalk sm:text-6xl">
                {patron.person_name}
              </h2>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-chalk/65">
                Club Patron · Universal AI University Sports Club
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-chalk/15 pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                    Institutional Role &amp; Introduction
                  </h3>
                  <div className="mt-2">
                    {patron.introduction ? (
                      <p className="font-editorial text-base leading-relaxed text-chalk/85">
                        {patron.introduction}
                      </p>
                    ) : (
                      <PlaceholderNotice fieldLabel="Patron introduction" dark />
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                    Patron Contributions
                  </h3>
                  <div className="mt-2">
                    {patron.contributions ? (
                      <p className="font-editorial text-base leading-relaxed text-chalk/85">
                        {patron.contributions}
                      </p>
                    ) : (
                      <PlaceholderNotice fieldLabel="Patron contributions" dark />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Presidential Baton Timeline */}
      <section className="bg-chalk py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
              Presidential Chronology · 2022–Present
            </span>
            <h2 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none text-night">
              Club Presidents
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-slate">
              Names and tenure years below reflect the verified club record.
              Biographies, contributions, achievements, and tenure memories
              remain editable placeholders until verified in Admin.
            </p>
          </div>

          <BatonTimelineSpine>
            <div className="space-y-12">
              {presidents.map((term) => (
                <article
                  key={term.id}
                  className="relative grid grid-cols-1 gap-6 border border-night/15 bg-chalk-paper p-6 sm:p-8 lg:grid-cols-12"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[37px] top-8 h-3.5 w-3.5 sm:-left-[43px] ${
                      term.is_current ? "bg-flare ring-4 ring-flare/25" : "bg-night"
                    }`}
                  />

                  <div className="lg:col-span-4">
                    <TypographicPortrait
                      name={term.person_name}
                      subtitle={`Tenure · ${term.tenure_label}`}
                      imageUrl={term.portrait_url}
                      tone={term.is_current ? "night" : "chalk"}
                      aspect="aspect-[4/5]"
                    />
                  </div>

                  <div className="flex flex-col justify-between lg:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-display text-3xl font-extrabold uppercase text-flare-ink">
                          {term.tenure_label}
                        </span>
                        {term.is_current ? (
                          <span className="bg-flare px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-night">
                            Current Baton Holder
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-1 font-display text-4xl font-extrabold uppercase text-night sm:text-5xl">
                        {term.person_name}
                      </h3>

                      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-night/15 pt-5 sm:grid-cols-2">
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate">
                            Introduction
                          </h4>
                          <div className="mt-1.5 text-sm text-night/85">
                            {term.introduction ? (
                              <p className="font-editorial">{term.introduction}</p>
                            ) : (
                              <PlaceholderNotice fieldLabel="introduction" />
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate">
                            Key Contributions
                          </h4>
                          <div className="mt-1.5 text-sm text-night/85">
                            {term.contributions ? (
                              <p className="font-editorial">{term.contributions}</p>
                            ) : (
                              <PlaceholderNotice fieldLabel="contributions" />
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate">
                            Tenure Achievements
                          </h4>
                          <div className="mt-1.5 text-sm text-night/85">
                            {term.achievements_summary ? (
                              <p className="font-editorial">{term.achievements_summary}</p>
                            ) : (
                              <PlaceholderNotice fieldLabel="achievements" />
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate">
                            Tenure Memories
                          </h4>
                          <div className="mt-1.5 text-sm text-night/85">
                            {term.tenure_memories ? (
                              <p className="font-editorial">{term.tenure_memories}</p>
                            ) : (
                              <PlaceholderNotice fieldLabel="tenure memories" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </BatonTimelineSpine>
        </div>
      </section>

      {/* Hall of Fame */}
      <section className="border-t border-night/15 bg-night py-16 text-chalk">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
            Permanent Inductees
          </span>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-chalk sm:text-5xl">
            Hall of Fame
          </h2>

          {hallOfFame.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {hallOfFame.map((inductee) => (
                <div
                  key={inductee.id}
                  className="border border-brass/40 bg-night-elevated p-6"
                >
                  <div className="text-xs uppercase tracking-[0.14em] text-brass">
                    {inductee.tenure_label}
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-extrabold uppercase">
                    {inductee.person_name}
                  </h3>
                  {inductee.achievements_summary ? (
                    <p className="font-editorial mt-3 text-sm text-chalk/80">
                      {inductee.achievements_summary}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 border border-dashed border-chalk/25 p-8 text-sm text-chalk/70">
              No Hall of Fame inductees have been formally verified yet. Club
              Administrators and Presidents can add verified inductees from{" "}
              <code className="text-brass">/admin/leadership</code>.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
