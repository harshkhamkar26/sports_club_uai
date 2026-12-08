import type { Metadata } from "next";
import { Suspense } from "react";
import { AchievementsExplorer } from "@/components/achievements/AchievementsExplorer";
import { BatonLaneHorizontal } from "@/components/motion/BatonLane";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Achievements & Trophy Room",
  description:
    "Filterable UAI Sports Club Trophy Room, Wall of Champions, and computed athletic records.",
};

export const dynamic = "force-dynamic";

export default async function AchievementsPage() {
  const data = await getPublicClubDataset();

  return (
    <div>
      <section className="bg-night py-16 text-chalk sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">
            Club Honours · Calculated From Stored Records
          </span>
          <h1 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            Trophy Room &amp; Wall of Champions.
          </h1>
          <p className="font-editorial mt-4 max-w-2xl text-lg text-chalk/80">
            Every statistic below is aggregated dynamically from stored club
            records. Select any trophy to inspect its competition story, squad,
            and archival photos.
          </p>
        </div>
      </section>

      <BatonLaneHorizontal />

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate">
            Loading Trophy Room...
          </div>
        }
      >
        <AchievementsExplorer
          achievements={data.achievements}
          sports={data.sports}
          media={data.media}
        />
      </Suspense>
    </div>
  );
}
