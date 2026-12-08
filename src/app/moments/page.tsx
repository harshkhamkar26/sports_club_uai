import type { Metadata } from "next";
import { Suspense } from "react";
import { MomentsGallery } from "@/components/moments/MomentsGallery";
import { BatonLaneHorizontal } from "@/components/motion/BatonLane";
import { getPublicClubDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Moments Gallery",
  description:
    "Photo and video archive of Universal AI University Sports Club with Memory of the Month and removal request support.",
};

export const dynamic = "force-dynamic";

export default async function MomentsPage() {
  const data = await getPublicClubDataset();

  return (
    <div>
      <section className="bg-night py-16 text-chalk sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-flare">
            Archival Media · Event &amp; Year Documented
          </span>
          <h1 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            Moments &amp; Memory Archive.
          </h1>
          <p className="font-editorial mt-4 max-w-2xl text-lg text-chalk/80">
            Every photograph carries its event and year on record. Subjects may
            request removal of any frame directly from the gallery.
          </p>
        </div>
      </section>

      <BatonLaneHorizontal />

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate">
            Loading Moments gallery...
          </div>
        }
      >
        <MomentsGallery media={data.media} />
      </Suspense>
    </div>
  );
}
