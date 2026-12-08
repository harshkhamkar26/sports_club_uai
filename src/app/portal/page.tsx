import Link from "next/link";
import { getAuthContext } from "@/lib/auth/guards";
import { EventRsvpButton } from "@/components/portal/EventRsvpButton";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ArticleRecord, EventRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const auth = await getAuthContext();
  const supabase = await createSupabaseServerClient();

  const [articlesRes, eventsRes, myRegRes] = await Promise.all([
    supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(5),
    supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: true })
      .limit(8),
    supabase
      .from("event_participants")
      .select("event_id, status")
      .eq("profile_id", auth.userId!),
  ]);

  const announcements = (articlesRes.data as ArticleRecord[] | null) ?? [];
  const events = (eventsRes.data as EventRecord[] | null) ?? [];
  const regMap = new Map<string, "registered" | "withdrawn">(
    ((myRegRes.data as Array<{ event_id: string; status: string }> | null) ?? []).map(
      (r) => [
        r.event_id,
        r.status === "registered" ? "registered" : "withdrawn",
      ],
    ),
  );

  return (
    <section className="bg-chalk py-12">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 border border-night/15 bg-chalk-paper p-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-flare-ink">
              Approved Member Dashboard
            </span>
            <h1 className="mt-1 font-display text-5xl font-extrabold uppercase text-night">
              {auth.profile?.full_name}
            </h1>
            <p className="mt-2 text-sm text-slate">
              {auth.profile?.email} ·{" "}
              {auth.profile?.student_id
                ? `ID: ${auth.profile.student_id}`
                : auth.profile?.account_type}
              {auth.profile?.department ? ` · ${auth.profile.department}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
            <Link
              href="/portal/directory"
              className="bg-night px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night"
            >
              Browse Alumni Directory
            </Link>
            <Link
              href="/portal/mentorship"
              className="border border-night/25 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-night"
            >
              Mentorship Inbox
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-extrabold uppercase text-night">
              Club Events &amp; Participation
            </h2>
            <div className="mt-4 space-y-4">
              {events.length === 0 ? (
                <p className="border border-dashed border-night/25 p-6 text-sm text-slate">
                  No events scheduled yet.
                </p>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-4 border border-night/15 bg-chalk-paper p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate">
                          {ev.visibility.replace("_", " ")}
                        </span>
                        <SampleBadge show={ev.is_sample} />
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-extrabold uppercase">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate">
                        {ev.starts_at
                          ? new Date(ev.starts_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "Date TBA"}{" "}
                        {ev.venue ? `· ${ev.venue}` : ""}
                      </p>
                    </div>
                    <EventRsvpButton
                      eventId={ev.id}
                      initialStatus={regMap.get(ev.id) ?? null}
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-extrabold uppercase text-night">
              Member Announcements
            </h2>
            <div className="mt-4 space-y-4">
              {announcements.length === 0 ? (
                <p className="border border-dashed border-night/25 p-6 text-sm text-slate">
                  No announcements published yet.
                </p>
              ) : (
                announcements.map((art) => (
                  <article
                    key={art.id}
                    className="border border-night/15 bg-chalk-paper p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-flare-ink">
                        {art.visibility.replace("_", " ")} · {art.category}
                      </span>
                      <SampleBadge show={art.is_sample} />
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-extrabold uppercase">
                      <Link
                        href={`/news/${art.slug}`}
                        className="hover:text-flare-ink"
                      >
                        {art.title}
                      </Link>
                    </h3>
                    <p className="font-editorial mt-2 text-sm text-night/80">
                      {art.excerpt}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
