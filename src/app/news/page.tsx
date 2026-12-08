import type { Metadata } from "next";
import Link from "next/link";
import { BatonLaneHorizontal } from "@/components/motion/BatonLane";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "News & Dispatches",
  description:
    "Official announcements, match reports, and editorial features from the Universal AI University Sports Club.",
};

export const dynamic = "force-dynamic";

export default async function NewsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "all" } = await searchParams;
  const data = await getPublicClubDataset();
  const mediaById = new Map(data.media.map((m) => [m.id, m]));

  const filtered =
    category === "all"
      ? data.articles
      : data.articles.filter((a) => a.category === category);

  const leadStory =
    filtered.find((a) => a.is_lead_story) ?? filtered[0] ?? null;
  const remaining = leadStory
    ? filtered.filter((a) => a.id !== leadStory.id)
    : [];

  const categories = [
    { value: "all", label: "All" },
    { value: "announcement", label: "Announcements" },
    { value: "match_report", label: "Match Reports" },
    { value: "feature", label: "Features" },
    { value: "olympics", label: "Olympics" },
    { value: "alumni_story", label: "Alumni Stories" },
  ];

  return (
    <div>
      <section className="bg-night py-16 text-chalk sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">
            Club Newsroom
          </span>
          <h1 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            Official Dispatches &amp; Features.
          </h1>

          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.value}
                href={cat.value === "all" ? "/news" : `/news?category=${cat.value}`}
                className={`border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                  category === cat.value
                    ? "border-flare bg-flare text-night"
                    : "border-chalk/25 text-chalk hover:border-brass"
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BatonLaneHorizontal />

      <section className="bg-chalk py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {leadStory ? (
            <article className="grid grid-cols-1 gap-8 border border-night/15 bg-chalk-paper p-6 sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                {(() => {
                  const cover = leadStory.cover_media_id
                    ? mediaById.get(leadStory.cover_media_id)
                    : null;
                  return (
                    <div className="aspect-[16/10] overflow-hidden bg-night">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cover?.public_url || "/placeholders/moment-olympics.svg"}
                        alt={cover?.alt_text || leadStory.title}
                        className="h-full w-full object-cover"
                        style={
                          cover
                            ? { objectPosition: `${cover.focal_x}% ${cover.focal_y}%` }
                            : undefined
                        }
                      />
                    </div>
                  );
                })()}
              </div>
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-flare px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-night">
                      Lead Story
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate">
                      {leadStory.category.replace(/_/g, " ")}
                    </span>
                    <SampleBadge show={leadStory.is_sample} />
                  </div>
                  <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-none text-night sm:text-5xl">
                    <Link
                      href={`/news/${leadStory.slug}`}
                      className="hover:text-flare-ink"
                    >
                      {leadStory.title}
                    </Link>
                  </h2>
                  <p className="font-editorial mt-4 text-base leading-relaxed text-night/85">
                    {leadStory.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-night/10 pt-4 text-xs">
                  <span className="text-slate">
                    {leadStory.published_at
                      ? new Date(leadStory.published_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Published"}
                  </span>
                  <Link
                    href={`/news/${leadStory.slug}`}
                    className="font-bold uppercase tracking-[0.12em] text-flare-ink hover:underline"
                  >
                    Read Full Article →
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="border border-dashed border-night/25 bg-chalk-paper p-10 text-center text-sm text-slate">
              No published stories in this category yet.
            </div>
          )}

          {remaining.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {remaining.map((art) => (
                <article
                  key={art.id}
                  className="flex flex-col justify-between border border-night/15 bg-chalk-paper p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-flare-ink">
                        {art.category.replace(/_/g, " ")}
                      </span>
                      <SampleBadge show={art.is_sample} />
                    </div>
                    <h3 className="mt-2 font-display text-3xl font-extrabold uppercase leading-tight text-night">
                      <Link
                        href={`/news/${art.slug}`}
                        className="hover:text-flare-ink"
                      >
                        {art.title}
                      </Link>
                    </h3>
                    <p className="font-editorial mt-3 text-sm leading-relaxed text-night/80">
                      {art.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-night/10 pt-3 text-xs text-slate">
                    <span>
                      {art.published_at
                        ? new Date(art.published_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Published"}
                    </span>
                    <Link
                      href={`/news/${art.slug}`}
                      className="font-bold uppercase tracking-[0.12em] text-night hover:text-flare-ink"
                    >
                      Read →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
