"use client";

import { useState } from "react";
import type {
  AuditLogRecord,
  EventRecord,
  LeadershipTermRecord,
  OlympicEditionRecord,
  OlympicTeamRecord,
  ProfileRecord,
  RoleSlug,
  SiteSettingsRecord,
  SportRecord,
} from "@/types/database";

type AdminTab =
  | "members"
  | "baton"
  | "olympics"
  | "content"
  | "events"
  | "alumni"
  | "leadership"
  | "settings";

export function AdminConsole({
  roles,
  members,
  leadership,
  editions,
  teams,
  events,
  sports,
  settings,
  auditLogs,
}: {
  roles: RoleSlug[];
  members: ProfileRecord[];
  leadership: LeadershipTermRecord[];
  editions: OlympicEditionRecord[];
  teams: OlympicTeamRecord[];
  events: EventRecord[];
  sports: SportRecord[];
  settings: SiteSettingsRecord;
  auditLogs: AuditLogRecord[];
}) {
  const isSuper = roles.includes("super_admin");
  const canMembers =
    isSuper || roles.includes("club_admin") || roles.includes("president");
  const canOlympics = isSuper || roles.includes("club_admin");
  const canContent =
    isSuper ||
    roles.includes("club_admin") ||
    roles.includes("content_editor") ||
    roles.includes("president");
  const canEvents =
    isSuper || roles.includes("club_admin") || roles.includes("president");
  const canAlumni = isSuper || roles.includes("alumni_manager");

  const [tab, setTab] = useState<AdminTab>(
    canMembers ? "members" : canContent ? "content" : "alumni",
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const currentPresident = leadership.find(
    (l) => l.role_type === "president" && l.is_current,
  );

  async function callApi(
    url: string,
    method: string,
    payload?: unknown,
    successText = "Saved.",
  ) {
    setFeedback(null);
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const data = (await res.json()) as { error?: string; inviteUrl?: string };
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error ?? "Action failed" });
      return null;
    }
    setFeedback({ type: "success", text: successText });
    return data;
  }

  return (
    <section className="bg-chalk py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-night/15 pb-6">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-flare-ink">
            Role-Based Administration · Active Roles: {roles.join(", ")}
          </span>
          <h1 className="mt-1 font-display text-5xl font-extrabold uppercase text-night">
            Club Control Room
          </h1>
        </div>

        {/* Tab Bar */}
        <div className="mt-6 flex flex-wrap gap-2">
          {canMembers ? (
            <button
              type="button"
              onClick={() => setTab("members")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "members"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Members ({members.filter((m) => m.approval_status === "pending").length} Pending)
            </button>
          ) : null}
          {isSuper ? (
            <button
              type="button"
              onClick={() => setTab("baton")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "baton"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Roles &amp; Pass The Baton
            </button>
          ) : null}
          {canOlympics ? (
            <button
              type="button"
              onClick={() => setTab("olympics")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "olympics"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Olympics Results
            </button>
          ) : null}
          {canContent ? (
            <button
              type="button"
              onClick={() => setTab("content")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "content"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Publish Story
            </button>
          ) : null}
          {canEvents ? (
            <button
              type="button"
              onClick={() => setTab("events")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "events"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Events &amp; Honours
            </button>
          ) : null}
          {canAlumni ? (
            <button
              type="button"
              onClick={() => setTab("alumni")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "alumni"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Alumni Manager
            </button>
          ) : null}
          {canMembers ? (
            <button
              type="button"
              onClick={() => setTab("leadership")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "leadership"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Leadership &amp; Patron
            </button>
          ) : null}
          {isSuper || roles.includes("club_admin") ? (
            <button
              type="button"
              onClick={() => setTab("settings")}
              className={`border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                tab === "settings"
                  ? "border-night bg-night text-chalk"
                  : "border-night/20 bg-chalk-paper"
              }`}
            >
              Settings &amp; Audit Log
            </button>
          ) : null}
        </div>

        {feedback ? (
          <p
            className={`mt-5 border p-3 text-xs font-medium ${
              feedback.type === "error"
                ? "border-flare bg-flare/10 text-flare-ink"
                : "border-night bg-night text-chalk"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        <div className="mt-6">
          {/* MEMBERS APPROVAL */}
          {tab === "members" && canMembers ? (
            <div className="space-y-3">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-4 border border-night/15 bg-chalk-paper p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink">
                      {m.approval_status} · {m.account_type}
                    </div>
                    <div className="font-display text-2xl font-extrabold uppercase">
                      {m.full_name}
                    </div>
                    <div className="text-xs text-slate">
                      {m.email} · ID: {m.student_id || "—"} · Info role:{" "}
                      {m.self_declared_club_role || "—"}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        callApi(
                          "/api/admin/members",
                          "PATCH",
                          { profile_id: m.id, decision: "approved" },
                          `${m.full_name} approved.`,
                        )
                      }
                      className="bg-night px-4 py-2 text-xs font-bold uppercase text-chalk hover:bg-flare hover:text-night"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        callApi(
                          "/api/admin/members",
                          "PATCH",
                          {
                            profile_id: m.id,
                            decision: "rejected",
                            rejection_reason: "Student verification did not match records",
                          },
                          `${m.full_name} rejected.`,
                        )
                      }
                      className="border border-night/25 px-4 py-2 text-xs font-bold uppercase"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* ROLES & PASS THE BATON */}
          {tab === "baton" && isSuper ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  await callApi(
                    "/api/admin/roles",
                    "POST",
                    {
                      user_id: String(fd.get("user_id") ?? ""),
                      role_slug: String(fd.get("role_slug") ?? "member"),
                      action: String(fd.get("action") ?? "grant"),
                    },
                    "Role updated and audited.",
                  );
                }}
                className="space-y-4 border border-night/15 bg-chalk-paper p-6"
              >
                <h2 className="font-display text-3xl font-extrabold uppercase">
                  Assign / Revoke Role
                </h2>
                <select
                  name="user_id"
                  required
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  {members
                    .filter((m) => m.approval_status === "approved")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name} ({m.email})
                      </option>
                    ))}
                </select>
                <select
                  name="role_slug"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  <option value="club_admin">Club Administrator</option>
                  <option value="president">President</option>
                  <option value="alumni_manager">Alumni Manager</option>
                  <option value="content_editor">Content Editor</option>
                  <option value="member">Member</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <select
                  name="action"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  <option value="grant">Grant Role</option>
                  <option value="revoke">Revoke Role</option>
                </select>
                <button
                  type="submit"
                  className="bg-night px-5 py-2.5 text-xs font-bold uppercase text-chalk hover:bg-flare hover:text-night"
                >
                  Apply Role Change
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!currentPresident) return;
                  const fd = new FormData(e.currentTarget);
                  await callApi(
                    "/api/admin/roles",
                    "PUT",
                    {
                      outgoing_term_id: currentPresident.id,
                      incoming_person_name: String(
                        fd.get("incoming_person_name") ?? "",
                      ),
                      incoming_profile_id:
                        String(fd.get("incoming_profile_id") ?? "") || null,
                      new_tenure_label: "Current",
                      start_year: Number(fd.get("start_year") ?? 2027),
                    },
                    "Presidential Baton passed and logged.",
                  );
                }}
                className="space-y-4 border border-flare bg-chalk-paper p-6"
              >
                <h2 className="font-display text-3xl font-extrabold uppercase text-night">
                  Pass The Baton (Presidential Handover)
                </h2>
                <p className="text-xs text-slate">
                  Current President:{" "}
                  <strong>{currentPresident?.person_name ?? "None"}</strong>.
                  Submitting archives the outgoing term and transfers the{" "}
                  <code>president</code> role.
                </p>
                <input
                  name="incoming_person_name"
                  required
                  placeholder="Incoming President Full Name"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <select
                  name="incoming_profile_id"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  <option value="">Optional: Link Approved User Account</option>
                  {members
                    .filter((m) => m.approval_status === "approved")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name} ({m.email})
                      </option>
                    ))}
                </select>
                <input
                  name="start_year"
                  type="number"
                  defaultValue={2027}
                  required
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="bg-flare px-5 py-2.5 text-xs font-bold uppercase text-night hover:bg-night hover:text-chalk"
                >
                  Archive Outgoing &amp; Pass Baton
                </button>
              </form>
            </div>
          ) : null}

          {/* OLYMPICS RESULTS */}
          {tab === "olympics" && canOlympics ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                await callApi(
                  "/api/admin/olympics",
                  "POST",
                  {
                    edition_id: String(fd.get("edition_id") ?? ""),
                    event_id: String(fd.get("event_id") ?? ""),
                    team_id: String(fd.get("team_id") ?? ""),
                    athlete_or_squad_name: String(
                      fd.get("athlete_or_squad_name") ?? "",
                    ),
                    placement: Number(fd.get("placement") ?? 1),
                    medal: String(fd.get("medal") ?? "gold"),
                    score_display: String(fd.get("score_display") ?? "") || null,
                    is_record: fd.get("is_record") === "on",
                    is_sample: false,
                  },
                  "Olympic result saved — medal tally recomputed.",
                );
              }}
              className="max-w-2xl space-y-4 border border-night/15 bg-chalk-paper p-6"
            >
              <h2 className="font-display text-3xl font-extrabold uppercase">
                Enter Official Olympic Result
              </h2>
              <select
                name="edition_id"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              >
                {editions.map((ed) => (
                  <option key={ed.id} value={ed.id}>
                    {ed.title} ({ed.year})
                  </option>
                ))}
              </select>
              <select
                name="event_id"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
              <select
                name="team_id"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <input
                name="athlete_or_squad_name"
                required
                placeholder="Athlete or Squad Name"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  name="placement"
                  type="number"
                  min={1}
                  defaultValue={1}
                  className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <select
                  name="medal"
                  className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                  <option value="bronze">Bronze</option>
                  <option value="none">None</option>
                </select>
                <input
                  name="score_display"
                  placeholder="Time / Score"
                  className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs">
                <input type="checkbox" name="is_record" />
                Mark as New Meet Record
              </label>
              <button
                type="submit"
                className="block bg-night px-5 py-2.5 text-xs font-bold uppercase text-chalk hover:bg-flare hover:text-night"
              >
                Save Result &amp; Recompute Tally
              </button>
            </form>
          ) : null}

          {/* CONTENT PUBLISHING */}
          {tab === "content" && canContent ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                await callApi(
                  "/api/admin/content",
                  "POST",
                  {
                    title: String(fd.get("title") ?? ""),
                    slug: String(fd.get("slug") ?? ""),
                    category: String(fd.get("category") ?? "announcement"),
                    excerpt: String(fd.get("excerpt") ?? ""),
                    body_mdx: String(fd.get("body_mdx") ?? ""),
                    status: String(fd.get("status") ?? "published"),
                    is_pinned_announcement:
                      fd.get("is_pinned_announcement") === "on",
                    visibility: "public",
                    is_sample: false,
                  },
                  "Article saved.",
                );
              }}
              className="max-w-2xl space-y-4 border border-night/15 bg-chalk-paper p-6"
            >
              <h2 className="font-display text-3xl font-extrabold uppercase">
                Publish Story / Announcement
              </h2>
              <input
                name="title"
                required
                placeholder="Headline"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <input
                name="slug"
                required
                placeholder="url-slug-lowercase"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  name="category"
                  className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  <option value="announcement">Announcement</option>
                  <option value="match_report">Match Report</option>
                  <option value="feature">Feature</option>
                  <option value="olympics">Olympics</option>
                  <option value="alumni_story">Alumni Story</option>
                </select>
                <select
                  name="status"
                  className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  <option value="published">Published Now</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              <textarea
                name="excerpt"
                rows={2}
                required
                placeholder="Short editorial excerpt..."
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <textarea
                name="body_mdx"
                rows={5}
                required
                placeholder="Full article body..."
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <label className="inline-flex items-center gap-2 text-xs">
                <input type="checkbox" name="is_pinned_announcement" />
                Pin to Homepage Announcement Strip
              </label>
              <button
                type="submit"
                className="block bg-night px-5 py-2.5 text-xs font-bold uppercase text-chalk hover:bg-flare hover:text-night"
              >
                Save Article
              </button>
            </form>
          ) : null}

          {/* EVENTS & HONOURS */}
          {tab === "events" && canEvents ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const startsLocal = String(fd.get("starts_at") ?? "");
                  await callApi(
                    "/api/admin/events",
                    "POST",
                    {
                      title: String(fd.get("title") ?? ""),
                      slug: String(fd.get("slug") ?? ""),
                      event_type: "club_event",
                      starts_at: startsLocal
                        ? new Date(startsLocal).toISOString()
                        : null,
                      is_date_confirmed: fd.get("is_date_confirmed") === "on",
                      is_featured_countdown:
                        fd.get("is_featured_countdown") === "on",
                      venue: String(fd.get("venue") ?? "") || null,
                      visibility: "public",
                      is_sample: false,
                    },
                    "Event created.",
                  );
                }}
                className="space-y-4 border border-night/15 bg-chalk-paper p-6"
              >
                <h2 className="font-display text-3xl font-extrabold uppercase">
                  Create Club Event
                </h2>
                <input
                  name="title"
                  required
                  placeholder="Event Title"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <input
                  name="slug"
                  required
                  placeholder="event-slug"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <input
                  name="venue"
                  placeholder="Venue"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <input
                  name="starts_at"
                  type="datetime-local"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <label className="block text-xs">
                  <input type="checkbox" name="is_date_confirmed" className="mr-2" />
                  Date Confirmed (enables countdown)
                </label>
                <label className="block text-xs">
                  <input
                    type="checkbox"
                    name="is_featured_countdown"
                    className="mr-2"
                  />
                  Feature on Homepage Countdown
                </label>
                <button
                  type="submit"
                  className="bg-night px-5 py-2.5 text-xs font-bold uppercase text-chalk"
                >
                  Save Event
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  await callApi(
                    "/api/admin/achievements",
                    "POST",
                    {
                      title: String(fd.get("title") ?? ""),
                      sport_id: String(fd.get("sport_id") ?? ""),
                      academic_year: String(fd.get("academic_year") ?? "2026-27"),
                      competition_level: String(
                        fd.get("competition_level") ?? "inter-university",
                      ),
                      category: String(fd.get("category") ?? "team"),
                      placement: String(fd.get("placement") ?? "Winner"),
                      event_name: String(fd.get("event_name") ?? ""),
                      story: String(fd.get("story") ?? "") || null,
                      is_featured: true,
                      is_verified: true,
                      is_sample: false,
                    },
                    "Achievement added to Trophy Room.",
                  );
                }}
                className="space-y-4 border border-night/15 bg-chalk-paper p-6"
              >
                <h2 className="font-display text-3xl font-extrabold uppercase">
                  Record Trophy / Honour
                </h2>
                <input
                  name="title"
                  required
                  placeholder="Honour Title"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <select
                  name="sport_id"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                >
                  {sports.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    name="academic_year"
                    defaultValue="2026-27"
                    className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                  />
                  <input
                    name="placement"
                    defaultValue="Champions"
                    className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    name="competition_level"
                    className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                  >
                    <option value="inter-university">Inter-University</option>
                    <option value="inter-college">Inter-College</option>
                    <option value="state">State</option>
                    <option value="national">National</option>
                  </select>
                  <select
                    name="category"
                    className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                  >
                    <option value="team">Team</option>
                    <option value="individual">Individual</option>
                    <option value="award">Award</option>
                  </select>
                </div>
                <input
                  name="event_name"
                  required
                  placeholder="Competition Name"
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <textarea
                  name="story"
                  rows={2}
                  placeholder="Verified match story..."
                  className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="bg-night px-5 py-2.5 text-xs font-bold uppercase text-chalk"
                >
                  Save Achievement
                </button>
              </form>
            </div>
          ) : null}

          {/* ALUMNI MANAGER */}
          {tab === "alumni" && canAlumni ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setInviteLink(null);
                const fd = new FormData(e.currentTarget);
                const res = await callApi(
                  "/api/admin/alumni",
                  "POST",
                  {
                    full_name: String(fd.get("full_name") ?? ""),
                    email: String(fd.get("email") ?? ""),
                  },
                  "Single-use alumni invitation generated.",
                );
                if (res?.inviteUrl) setInviteLink(res.inviteUrl);
              }}
              className="max-w-lg space-y-4 border border-night/15 bg-chalk-paper p-6"
            >
              <h2 className="font-display text-3xl font-extrabold uppercase">
                Invite Alumnus
              </h2>
              <input
                name="full_name"
                required
                placeholder="Alumnus Full Name"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Personal Email"
                className="w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-night px-5 py-2.5 text-xs font-bold uppercase text-chalk"
              >
                Create 7-Day Invite Link
              </button>
              {inviteLink ? (
                <div className="border border-brass bg-chalk p-3 text-xs break-all">
                  <strong>Share this invite URL:</strong> {inviteLink}
                </div>
              ) : null}
            </form>
          ) : null}

          {/* LEADERSHIP EDITOR */}
          {tab === "leadership" && canMembers ? (
            <div className="space-y-4">
              {leadership.map((term) => (
                <form
                  key={term.id}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    await callApi(
                      "/api/admin/leadership",
                      "PATCH",
                      {
                        id: term.id,
                        introduction: String(fd.get("introduction") ?? "") || null,
                        contributions: String(fd.get("contributions") ?? "") || null,
                      },
                      `Updated ${term.person_name}.`,
                    );
                  }}
                  className="border border-night/15 bg-chalk-paper p-5"
                >
                  <div className="font-display text-2xl font-extrabold uppercase">
                    {term.person_name} · {term.tenure_label}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <textarea
                      name="introduction"
                      rows={2}
                      defaultValue={term.introduction ?? ""}
                      placeholder="Verified introduction..."
                      className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                    />
                    <textarea
                      name="contributions"
                      rows={2}
                      defaultValue={term.contributions ?? ""}
                      placeholder="Verified contributions..."
                      className="border border-night/25 bg-chalk px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="mt-3 bg-night px-4 py-2 text-xs font-bold uppercase text-chalk"
                  >
                    Save Term
                  </button>
                </form>
              ))}
            </div>
          ) : null}

          {/* SETTINGS & AUDIT LOG */}
          {tab === "settings" ? (
            <div className="space-y-8">
              {isSuper ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      const domains = String(fd.get("domains") ?? "")
                        .split(",")
                        .map((d) => d.trim())
                        .filter(Boolean);
                      await callApi(
                        "/api/admin/settings",
                        "PATCH",
                        {
                          allowed_email_domains: domains,
                          max_open_mentorship_requests: Number(
                            fd.get("max_open") ?? 3,
                          ),
                        },
                        "Site settings updated.",
                      );
                    }}
                    className="space-y-4 border border-night/15 bg-chalk-paper p-6"
                  >
                    <h2 className="font-display text-3xl font-extrabold uppercase">
                      Site Settings
                    </h2>
                    <div>
                      <label className="block text-xs font-bold uppercase">
                        Allowed University Email Domains (comma-separated)
                      </label>
                      <input
                        name="domains"
                        defaultValue={settings.allowed_email_domains.join(", ")}
                        className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase">
                        Max Open Mentorship Requests Per Student
                      </label>
                      <input
                        name="max_open"
                        type="number"
                        defaultValue={settings.max_open_mentorship_requests}
                        className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-night px-4 py-2 text-xs font-bold uppercase text-chalk"
                    >
                      Update Settings
                    </button>
                  </form>

                  <div className="border border-flare bg-chalk-paper p-6">
                    <h2 className="font-display text-3xl font-extrabold uppercase text-night">
                      Remove Demonstration Data
                    </h2>
                    <p className="mt-2 text-sm text-slate">
                      Deletes all records marked <code>is_sample = true</code>{" "}
                      across achievements, events, Olympics, articles, and
                      media, while keeping verified leadership records intact.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        callApi(
                          "/api/admin/settings",
                          "DELETE",
                          undefined,
                          "All Sample data purged from database.",
                        )
                      }
                      className="mt-5 bg-flare px-5 py-2.5 text-xs font-bold uppercase text-night hover:bg-night hover:text-chalk"
                    >
                      Purge All Sample Data
                    </button>
                  </div>
                </div>
              ) : null}

              <div>
                <h2 className="font-display text-3xl font-extrabold uppercase">
                  Immutable Audit Log (Recent 25)
                </h2>
                <div className="mt-3 overflow-x-auto border border-night/15 bg-chalk-paper">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-night/15 bg-chalk uppercase tracking-wider text-slate">
                      <tr>
                        <th className="px-3 py-2.5">Time</th>
                        <th className="px-3 py-2.5">Action</th>
                        <th className="px-3 py-2.5">Target</th>
                        <th className="px-3 py-2.5">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr
                          key={log.id}
                          className="border-b border-night/10 last:border-b-0"
                        >
                          <td className="px-3 py-2 text-slate">
                            {new Date(log.created_at).toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2 font-bold text-night">
                            {log.action}
                          </td>
                          <td className="px-3 py-2">
                            {log.target_table} ({log.target_id.slice(0, 8)})
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px] text-slate">
                            {JSON.stringify(log.metadata)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
