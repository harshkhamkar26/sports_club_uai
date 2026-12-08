"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Flag, Play, X } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import type { MediaCategory, MediaRecord } from "@/types/database";

const CATEGORY_LABELS: { value: MediaCategory | "all"; label: string }[] = [
  { value: "all", label: "All Categories" },
  { value: "victories", label: "Victories" },
  { value: "tournaments", label: "Tournaments" },
  { value: "training", label: "Training" },
  { value: "behind_the_scenes", label: "Behind the Scenes" },
  { value: "celebrations", label: "Celebrations" },
  { value: "olympics", label: "Olympics" },
  { value: "club_events", label: "Club Events" },
  { value: "past_leadership", label: "Past Leadership" },
];

export function MomentsGallery({ media }: { media: MediaRecord[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "all";
  const activeYear = searchParams.get("year") ?? "all";

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [removalTarget, setRemovalTarget] = useState<MediaRecord | null>(null);
  const [removalStatus, setRemovalStatus] = useState<{
    type: "idle" | "submitting" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const touchStartX = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const years = useMemo(
    () =>
      Array.from(new Set(media.map((m) => String(m.caption_year)))).sort((a, b) =>
        b.localeCompare(a),
      ),
    [media],
  );

  const filtered = useMemo(
    () =>
      media.filter((item) => {
        if (activeCategory !== "all" && item.category !== activeCategory) {
          return false;
        }
        if (activeYear !== "all" && String(item.caption_year) !== activeYear) {
          return false;
        }
        return true;
      }),
    [media, activeCategory, activeYear],
  );

  const memoryOfMonth = useMemo(
    () => media.find((m) => m.is_memory_of_the_month) ?? media[0] ?? null,
    [media],
  );

  const photos = useMemo(
    () => filtered.filter((m) => m.media_type === "image"),
    [filtered],
  );
  const videos = useMemo(
    () => filtered.filter((m) => m.media_type === "video"),
    [filtered],
  );

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === "all") next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (viewerIndex === null) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewerIndex(null);
      } else if (e.key === "ArrowRight") {
        setViewerIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length,
        );
      } else if (e.key === "ArrowLeft") {
        setViewerIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewerIndex, filtered.length]);

  async function submitRemoval(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!removalTarget) return;
    setRemovalStatus({ type: "submitting" });

    const formData = new FormData(e.currentTarget);
    const payload = {
      media_id: removalTarget.id,
      requester_name: String(formData.get("requester_name") ?? ""),
      requester_email: String(formData.get("requester_email") ?? ""),
      reason: String(formData.get("reason") ?? ""),
    };

    try {
      const res = await fetch("/api/media-removal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setRemovalStatus({
          type: "error",
          message: data.error ?? "Unable to submit request",
        });
        return;
      }
      setRemovalStatus({
        type: "success",
        message: data.message ?? "Removal request recorded.",
      });
    } catch {
      setRemovalStatus({
        type: "error",
        message: "Network error submitting removal request.",
      });
    }
  }

  const currentViewerItem =
    viewerIndex !== null ? filtered[viewerIndex] ?? null : null;

  return (
    <div>
      {/* Memory of the Month */}
      {memoryOfMonth ? (
        <section className="border-b border-night/15 bg-chalk-paper py-12">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] overflow-hidden border border-night/15 bg-night">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={memoryOfMonth.public_url || "/placeholders/moment-track.svg"}
                  alt={memoryOfMonth.alt_text}
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${memoryOfMonth.focal_x}% ${memoryOfMonth.focal_y}%`,
                  }}
                />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2">
                <span className="bg-flare px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-night">
                  Memory of the Month
                </span>
                <SampleBadge show={memoryOfMonth.is_sample} />
              </div>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-night sm:text-5xl">
                {memoryOfMonth.title || memoryOfMonth.caption_event}
              </h2>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate">
                {memoryOfMonth.caption_event} · {memoryOfMonth.caption_year}
              </p>
              <p className="font-editorial mt-4 text-base text-night/80">
                {memoryOfMonth.alt_text}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Filter Bar */}
      <section className="border-b border-night/15 bg-chalk py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_LABELS.map((cat) => {
              const selected = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setFilter("category", cat.value)}
                  className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                    selected
                      ? "border-night bg-night text-chalk"
                      : "border-night/20 bg-chalk-paper text-night hover:border-flare"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="moments-year"
              className="text-xs font-bold uppercase tracking-[0.12em] text-slate"
            >
              Year
            </label>
            <select
              id="moments-year"
              value={activeYear}
              onChange={(e) => setFilter("year", e.target.value)}
              className="border border-night/25 bg-chalk-paper px-3 py-1.5 text-sm text-night"
            >
              <option value="all">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Masonry Photo Gallery */}
      <section className="bg-chalk py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-4xl font-extrabold uppercase text-night">
            Photo Archive ({photos.length})
          </h2>

          {photos.length === 0 ? (
            <p className="mt-4 text-sm text-slate">
              No photos match the current category and year filters.
            </p>
          ) : (
            <div className="mt-6 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
              {photos.map((item) => {
                const idxInFiltered = filtered.findIndex((f) => f.id === item.id);
                return (
                  <figure
                    key={item.id}
                    className="break-inside-avoid border border-night/15 bg-chalk-paper"
                  >
                    <button
                      type="button"
                      onClick={() => setViewerIndex(idxInFiltered)}
                      className="group relative block w-full overflow-hidden bg-night text-left"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.public_url || "/placeholders/moment-track.svg"}
                        alt={item.alt_text}
                        loading="lazy"
                        className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        style={{
                          objectPosition: `${item.focal_x}% ${item.focal_y}%`,
                        }}
                      />
                      <span className="absolute left-3 top-3">
                        <SampleBadge show={item.is_sample} variant="flare" />
                      </span>
                    </button>
                    <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
                      <div>
                        <div className="text-xs font-semibold text-night">
                          {item.caption_event}
                        </div>
                        <div className="text-[11px] uppercase tracking-[0.12em] text-slate">
                          {item.caption_year} · {item.category.replace(/_/g, " ")}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRemovalTarget(item);
                          setRemovalStatus({ type: "idle" });
                        }}
                        title="Request removal of this photo"
                        aria-label={`Request removal for ${item.caption_event}`}
                        className="border border-night/20 p-2 text-slate hover:border-flare hover:text-flare-ink"
                      >
                        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Video Gallery */}
      <section className="border-t border-night/15 bg-night py-16 text-chalk">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-4xl font-extrabold uppercase text-chalk">
            Video Archive ({videos.length})
          </h2>

          {videos.length === 0 ? (
            <p className="mt-4 text-sm text-chalk/70">
              No videos match the current filters.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {videos.map((vid) => {
                const isVideoFile = vid.public_url?.endsWith(".mp4");
                return (
                  <article
                    key={vid.id}
                    className="border border-chalk/15 bg-night-elevated p-5"
                  >
                    <div className="relative aspect-video overflow-hidden bg-night">
                      {isVideoFile ? (
                        <video
                          controls
                          preload="metadata"
                          className="h-full w-full object-cover"
                        >
                          <source src={vid.public_url!} type="video/mp4" />
                          {vid.video_captions_vtt_path ? (
                            <track
                              kind="captions"
                              src={vid.video_captions_vtt_path}
                              srcLang="en"
                              label="English captions"
                              default
                            />
                          ) : null}
                        </video>
                      ) : (
                        <div className="relative h-full w-full">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={vid.public_url || "/placeholders/moment-celebration.svg"}
                            alt={vid.alt_text}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-night/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-brass">
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            Captions Ready (.vtt)
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-2xl font-bold uppercase text-chalk">
                          {vid.title || vid.caption_event}
                        </h3>
                        <p className="text-xs text-chalk/65">
                          {vid.caption_event} · {vid.caption_year}
                        </p>
                      </div>
                      <SampleBadge show={vid.is_sample} variant="light" />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Full-Screen Accessible Lightbox */}
      {currentViewerItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen moment viewer"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-night/95 p-4 text-chalk sm:p-8"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta =
              (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            if (delta > 50) {
              setViewerIndex(
                (prev) =>
                  ((prev ?? 0) - 1 + filtered.length) % filtered.length,
              );
            } else if (delta < -50) {
              setViewerIndex((prev) => ((prev ?? 0) + 1) % filtered.length);
            }
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs uppercase tracking-[0.14em] text-brass">
              {currentViewerItem.caption_event} · {currentViewerItem.caption_year}
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setViewerIndex(null)}
              aria-label="Close viewer"
              className="border border-chalk/25 p-2 hover:border-flare hover:text-flare"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="my-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() =>
                setViewerIndex(
                  (prev) =>
                    ((prev ?? 0) - 1 + filtered.length) % filtered.length,
                )
              }
              aria-label="Previous moment"
              className="border border-chalk/25 p-3 hover:border-flare hover:text-flare"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>

            <div className="max-h-[75vh] max-w-4xl overflow-hidden border border-chalk/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentViewerItem.public_url || "/placeholders/moment-track.svg"}
                alt={currentViewerItem.alt_text}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setViewerIndex((prev) => ((prev ?? 0) + 1) % filtered.length)
              }
              aria-label="Next moment"
              className="border border-chalk/25 p-3 hover:border-flare hover:text-flare"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-chalk/15 pt-4 text-xs text-chalk/80">
            <span>{currentViewerItem.alt_text}</span>
            <span>Use ← / → arrow keys or swipe · Esc to close</span>
          </div>
        </div>
      ) : null}

      {/* Photo Removal Request Modal */}
      {removalTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="removal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4"
        >
          <div className="w-full max-w-lg border border-night bg-chalk p-6 text-night">
            <div className="flex items-start justify-between gap-4 border-b border-night/15 pb-3">
              <div>
                <h3
                  id="removal-modal-title"
                  className="font-display text-3xl font-extrabold uppercase"
                >
                  Request Photo Removal
                </h3>
                <p className="text-xs text-slate">
                  {removalTarget.caption_event} ({removalTarget.caption_year})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRemovalTarget(null)}
                aria-label="Close removal dialog"
                className="border border-night/25 p-1.5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={submitRemoval} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="rem-name"
                  className="block text-xs font-bold uppercase tracking-[0.1em]"
                >
                  Your Name
                </label>
                <input
                  id="rem-name"
                  name="requester_name"
                  required
                  className="mt-1 w-full border border-night/25 bg-chalk-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="rem-email"
                  className="block text-xs font-bold uppercase tracking-[0.1em]"
                >
                  Email
                </label>
                <input
                  id="rem-email"
                  name="requester_email"
                  type="email"
                  required
                  className="mt-1 w-full border border-night/25 bg-chalk-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="rem-reason"
                  className="block text-xs font-bold uppercase tracking-[0.1em]"
                >
                  Reason for Removal
                </label>
                <textarea
                  id="rem-reason"
                  name="reason"
                  rows={3}
                  required
                  minLength={10}
                  className="mt-1 w-full border border-night/25 bg-chalk-paper px-3 py-2 text-sm"
                />
              </div>

              {removalStatus.type === "error" ? (
                <p className="border border-flare bg-flare/10 p-3 text-xs font-medium text-flare-ink">
                  {removalStatus.message}
                </p>
              ) : null}
              {removalStatus.type === "success" ? (
                <p className="border border-night bg-night p-3 text-xs font-medium text-chalk">
                  {removalStatus.message}
                </p>
              ) : null}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRemovalTarget(null)}
                  className="border border-night/25 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={removalStatus.type === "submitting"}
                  className="bg-night px-5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night disabled:opacity-50"
                >
                  {removalStatus.type === "submitting"
                    ? "Submitting..."
                    : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
