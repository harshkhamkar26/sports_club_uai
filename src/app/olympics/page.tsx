import type { Metadata } from "next";
import { OlympicsEditionView } from "@/components/olympics/EditionView";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "UAI Sports Olympics",
  description:
    "Official UAI Sports Olympics hub: edition selector, schedule, houses, computed medal tally, leaderboard, and awards.",
};

export const dynamic = "force-dynamic";

export default async function OlympicsIndexPage() {
  const data = await getPublicClubDataset();
  const edition =
    data.editions.find((e) => e.id === data.settings.active_olympic_edition_id) ??
    data.editions.find((e) => e.status === "live") ??
    data.editions[0];

  if (!edition) {
    return (
      <div className="bg-night py-24 text-center text-chalk">
        <h1 className="font-display text-5xl font-extrabold uppercase">
          UAI Sports Olympics
        </h1>
        <p className="mt-3 text-sm text-chalk/70">
          No Olympic editions have been published yet.
        </p>
      </div>
    );
  }

  return (
    <OlympicsEditionView
      edition={edition}
      allEditions={data.editions}
      teams={data.teams.filter((t) => t.edition_id === edition.id)}
      fixtures={data.events.filter((e) => e.olympic_edition_id === edition.id)}
      results={data.results.filter((r) => r.edition_id === edition.id)}
      gallery={data.media.filter((m) => m.olympic_edition_id === edition.id)}
    />
  );
}
