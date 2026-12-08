import type { Metadata } from "next";
import Link from "next/link";
import { BatonLaneHorizontal } from "@/components/motion/BatonLane";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { TypographicPortrait } from "@/components/ui/TypographicPortrait";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Alumni Spotlights",
  description:
    "Publicly consented alumni stories from the Universal AI University Sports Club cohort.",
};

export const dynamic = "force-dynamic";

export default async function AlumniPublicPage() {
  const data = await getPublicClubDataset();

  return (
    <div>
      <section className="bg-night py-16 text-chalk sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">
            Alumni Connect · Public Spotlights Only
          </span>
          <h1 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            Graduation Changes The Jersey, Never The House.
          </h1>
          <p className="font-editorial mt-4 max-w-2xl text-lg text-chalk/80">
            Visitors see only spotlight stories that alumni have explicitly
            consented to publish. Approved UAI Sports Club members access the
            full searchable Alumni Directory and mentorship flow inside the
            Member Portal.
          </p>
          <div className="mt-6">
            <Link
              href="/portal/directory"
              className="inline-flex items-center border border-flare bg-flare px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-night hover:bg-chalk"
            >
              Open Member Directory →
            </Link>
          </div>
        </div>
      </section>

      <BatonLaneHorizontal />

      <section className="bg-chalk py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {data.spotlights.length === 0 ? (
            <div className="border border-dashed border-night/25 bg-chalk-paper p-10 text-center text-sm text-slate">
              No public alumni spotlights have been published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {data.spotlights.map((alum) => (
                <article
                  key={alum.id}
                  className="grid grid-cols-1 gap-6 border border-night/15 bg-chalk-paper p-6 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <TypographicPortrait
                      name={alum.full_name}
                      subtitle={`Class of ${alum.graduation_year}`}
                      tone="chalk"
                      aspect="aspect-[4/5]"
                    />
                  </div>
                  <div className="flex flex-col justify-between sm:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <SampleBadge show={alum.is_sample} />
                        <span className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink">
                          Batch of {alum.graduation_year}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-night">
                        {alum.full_name}
                      </h2>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate">
                        {alum.former_club_role ?? "Former Club Athlete"}
                      </p>
                      {alum.designation || alum.company ? (
                        <p className="mt-2 text-sm font-semibold text-night">
                          {[alum.designation, alum.company, alum.industry]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : null}
                      {alum.achievements_summary ? (
                        <p className="font-editorial mt-3 text-sm leading-relaxed text-night/80">
                          {alum.achievements_summary}
                        </p>
                      ) : null}
                      {alum.advice_post ? (
                        <blockquote className="font-editorial mt-4 border-l-2 border-flare pl-3 text-sm italic text-night/90">
                          “{alum.advice_post}”
                        </blockquote>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
