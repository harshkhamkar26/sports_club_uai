import type { Metadata } from "next";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { runPublicSearch } from "@/lib/data/computations";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Public Search",
  description:
    "Search published club leadership, consented alumni spotlights, achievements, events, Olympic editions, and news.",
};

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const data = await getPublicClubDataset();

  const results = runPublicSearch(q, {
    leadership: data.leadership,
    alumni: data.spotlights,
    achievements: data.achievements,
    events: data.events,
    editions: data.editions,
    articles: data.articles,
  });

  const totalHits =
    results.people.length +
    results.spotlights.length +
    results.achievements.length +
    results.events.length +
    results.editions.length +
    results.articles.length;

  return (
    <div>
      <section className="bg-night py-14 text-chalk">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">
            Public Archive Search
          </span>
          <h1 className="mt-2 font-display text-5xl font-extrabold uppercase sm:text-6xl">
            Search The Club Record
          </h1>
          <p className="mt-2 text-sm text-chalk/70">
            Searches published leadership, consented alumni spotlights,
            achievements, public events, Olympic editions, and news. Private
            member records are never indexed.
          </p>

          <form action="/search" method="GET" className="mt-6 flex gap-2">
            <label htmlFor="public-search-input" className="sr-only">
              Search query
            </label>
            <input
              id="public-search-input"
              name="q"
              defaultValue={q}
              placeholder="Search e.g. Rishabh, Basketball, 2026, Vanguard..."
              className="w-full border border-chalk/25 bg-night-elevated px-4 py-3 text-sm text-chalk placeholder:text-chalk/45"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 bg-flare px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-night hover:bg-chalk"
            >
              <SearchIcon className="h-4 w-4" aria-hidden="true" />
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="bg-chalk py-14">
        <div className="mx-auto max-w-4xl space-y-10 px-4 sm:px-6">
          {!q.trim() ? (
            <p className="text-sm text-slate">
              Enter a keyword above to search across all public sections.
            </p>
          ) : totalHits === 0 ? (
            <div className="border border-dashed border-night/25 bg-chalk-paper p-8 text-sm text-slate">
              No public records matched “{q}”.
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate">
                {totalHits} public result(s) for “{q}”
              </p>

              {results.people.length > 0 ? (
                <div>
                  <h2 className="border-b border-night/15 pb-2 font-display text-3xl font-extrabold uppercase">
                    Leadership &amp; Patron ({results.people.length})
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {results.people.map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center justify-between border border-night/10 bg-chalk-paper px-4 py-3"
                      >
                        <div>
                          <span className="font-semibold">{p.person_name}</span>
                          <span className="ml-2 text-xs text-slate">
                            · {p.role_type} ({p.tenure_label})
                          </span>
                        </div>
                        <Link
                          href="/legacy"
                          className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink"
                        >
                          Legacy →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {results.spotlights.length > 0 ? (
                <div>
                  <h2 className="border-b border-night/15 pb-2 font-display text-3xl font-extrabold uppercase">
                    Alumni Spotlights ({results.spotlights.length})
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {results.spotlights.map((a) => (
                      <li
                        key={a.id}
                        className="flex items-center justify-between border border-night/10 bg-chalk-paper px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{a.full_name}</span>
                          <SampleBadge show={a.is_sample} />
                        </div>
                        <Link
                          href="/alumni"
                          className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink"
                        >
                          Spotlights →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {results.achievements.length > 0 ? (
                <div>
                  <h2 className="border-b border-night/15 pb-2 font-display text-3xl font-extrabold uppercase">
                    Achievements ({results.achievements.length})
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {results.achievements.map((ach) => (
                      <li
                        key={ach.id}
                        className="flex items-center justify-between border border-night/10 bg-chalk-paper px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{ach.title}</span>
                          <span className="text-xs text-slate">
                            ({ach.academic_year})
                          </span>
                          <SampleBadge show={ach.is_sample} />
                        </div>
                        <Link
                          href={`/achievements?year=${encodeURIComponent(ach.academic_year)}`}
                          className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink"
                        >
                          Trophy Room →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {results.editions.length > 0 ? (
                <div>
                  <h2 className="border-b border-night/15 pb-2 font-display text-3xl font-extrabold uppercase">
                    Olympic Editions ({results.editions.length})
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {results.editions.map((ed) => (
                      <li
                        key={ed.id}
                        className="flex items-center justify-between border border-night/10 bg-chalk-paper px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{ed.title}</span>
                          <SampleBadge show={ed.is_sample} />
                        </div>
                        <Link
                          href={`/olympics/${ed.year}`}
                          className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink"
                        >
                          Edition →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {results.events.length > 0 ? (
                <div>
                  <h2 className="border-b border-night/15 pb-2 font-display text-3xl font-extrabold uppercase">
                    Public Events ({results.events.length})
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {results.events.map((ev) => (
                      <li
                        key={ev.id}
                        className="flex items-center justify-between border border-night/10 bg-chalk-paper px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{ev.title}</span>
                          <SampleBadge show={ev.is_sample} />
                        </div>
                        <span className="text-xs text-slate">{ev.venue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {results.articles.length > 0 ? (
                <div>
                  <h2 className="border-b border-night/15 pb-2 font-display text-3xl font-extrabold uppercase">
                    News &amp; Dispatches ({results.articles.length})
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {results.articles.map((art) => (
                      <li
                        key={art.id}
                        className="flex items-center justify-between border border-night/10 bg-chalk-paper px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{art.title}</span>
                          <SampleBadge show={art.is_sample} />
                        </div>
                        <Link
                          href={`/news/${art.slug}`}
                          className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink"
                        >
                          Read →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
