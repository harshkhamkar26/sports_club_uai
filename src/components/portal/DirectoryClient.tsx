"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import type { AlumniProfileRecord } from "@/types/database";

export function DirectoryClient({
  alumni,
  isAlumnusSelf,
  ownProfile,
}: {
  alumni: AlumniProfileRecord[];
  isAlumnusSelf: boolean;
  ownProfile: AlumniProfileRecord | null;
}) {
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [sportFilter, setSportFilter] = useState("all");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [mentorOnly, setMentorOnly] = useState(false);

  const [requestTarget, setRequestTarget] = useState<AlumniProfileRecord | null>(
    null,
  );
  const [reqStatus, setReqStatus] = useState<{
    type: "idle" | "submitting" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const [selfNotice, setSelfNotice] = useState<string | null>(null);

  const years = useMemo(
    () =>
      Array.from(new Set(alumni.map((a) => String(a.graduation_year)))).sort(
        (a, b) => b.localeCompare(a),
      ),
    [alumni],
  );
  const sports = useMemo(
    () => Array.from(new Set(alumni.flatMap((a) => a.sports))).sort(),
    [alumni],
  );
  const industries = useMemo(
    () =>
      Array.from(
        new Set(alumni.map((a) => a.industry).filter(Boolean) as string[]),
      ).sort(),
    [alumni],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alumni.filter((a) => {
      if (yearFilter !== "all" && String(a.graduation_year) !== yearFilter)
        return false;
      if (sportFilter !== "all" && !a.sports.includes(sportFilter)) return false;
      if (industryFilter !== "all" && a.industry !== industryFilter) return false;
      if (mentorOnly && !a.mentorship_available) return false;
      if (!q) return true;
      return (
        a.full_name.toLowerCase().includes(q) ||
        (a.company ?? "").toLowerCase().includes(q) ||
        (a.designation ?? "").toLowerCase().includes(q) ||
        (a.industry ?? "").toLowerCase().includes(q) ||
        a.sports.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [alumni, query, yearFilter, sportFilter, industryFilter, mentorOnly]);

  async function sendMentorshipRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!requestTarget) return;
    setReqStatus({ type: "submitting" });

    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/portal/mentorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alumnus_id: requestTarget.id,
          goal: String(fd.get("goal") ?? ""),
          message: String(fd.get("message") ?? ""),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setReqStatus({
          type: "error",
          message: data.error ?? "Unable to send mentorship request",
        });
        return;
      }
      setReqStatus({
        type: "success",
        message:
          "Mentorship request sent. Contact details unlock automatically if accepted.",
      });
    } catch {
      setReqStatus({ type: "error", message: "Network error sending request." });
    }
  }

  async function saveOwnAlumniProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ownProfile) return;
    setSelfNotice(null);
    const fd = new FormData(e.currentTarget);

    const payload = {
      graduation_year: Number(fd.get("graduation_year") ?? ownProfile.graduation_year),
      former_club_role: String(fd.get("former_club_role") ?? ""),
      sports: String(fd.get("sports") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      company: String(fd.get("company") ?? ""),
      designation: String(fd.get("designation") ?? ""),
      industry: String(fd.get("industry") ?? ""),
      linkedin_url: String(fd.get("linkedin_url") ?? ""),
      contact_email: String(fd.get("contact_email") ?? ""),
      advice_post: String(fd.get("advice_post") ?? ""),
      mentorship_available: fd.get("mentorship_available") === "on",
      public_spotlight_consent: fd.get("public_spotlight_consent") === "on",
      is_hidden: fd.get("is_hidden") === "on",
      visible_fields: {
        company: fd.get("vis_company") === "on",
        designation: fd.get("vis_designation") === "on",
        industry: fd.get("vis_industry") === "on",
        linkedin_url: fd.get("vis_linkedin") === "on",
        contact_email: false,
      },
    };

    const res = await fetch("/api/portal/alumni-profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    setSelfNotice(
      res.ok ? "Your alumni profile and consent preferences were saved." : data.error ?? "Update failed",
    );
  }

  return (
    <div className="space-y-10">
      {isAlumnusSelf && ownProfile ? (
        <form
          onSubmit={saveOwnAlumniProfile}
          className="border border-brass bg-chalk-paper p-6"
        >
          <h2 className="font-display text-3xl font-extrabold uppercase text-night">
            Your Alumni Profile &amp; Consent Controls
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              name="graduation_year"
              type="number"
              defaultValue={ownProfile.graduation_year}
              placeholder="Graduation Year"
              className="border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
            <input
              name="company"
              defaultValue={ownProfile.company ?? ""}
              placeholder="Company"
              className="border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
            <input
              name="designation"
              defaultValue={ownProfile.designation ?? ""}
              placeholder="Designation"
              className="border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
            <input
              name="industry"
              defaultValue={ownProfile.industry ?? ""}
              placeholder="Industry"
              className="border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
            <input
              name="sports"
              defaultValue={ownProfile.sports.join(", ")}
              placeholder="Sports (comma-separated)"
              className="border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
            <input
              name="contact_email"
              defaultValue={ownProfile.contact_email ?? ""}
              placeholder="Contact email (revealed only on accept)"
              className="border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>
          <textarea
            name="advice_post"
            rows={2}
            defaultValue={ownProfile.advice_post ?? ""}
            placeholder="Share advice for current student-athletes..."
            className="mt-3 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
          />
          <div className="mt-3 flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="mentorship_available"
                defaultChecked={ownProfile.mentorship_available}
              />
              Available for Mentorship
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="public_spotlight_consent"
                defaultChecked={ownProfile.public_spotlight_consent}
              />
              Consent to Public Spotlight
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="is_hidden"
                defaultChecked={ownProfile.is_hidden}
              />
              Hide Profile from Directory
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="vis_company"
                defaultChecked={ownProfile.visible_fields.company}
              />
              Show Company
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="vis_designation"
                defaultChecked={ownProfile.visible_fields.designation}
              />
              Show Designation
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="vis_industry"
                defaultChecked={ownProfile.visible_fields.industry}
              />
              Show Industry
            </label>
          </div>
          {selfNotice ? (
            <p className="mt-3 text-xs font-semibold text-flare-ink">{selfNotice}</p>
          ) : null}
          <button
            type="submit"
            className="mt-4 bg-night px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night"
          >
            Save Alumni Settings
          </button>
        </form>
      ) : null}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 border border-night/15 bg-chalk-paper p-5 sm:grid-cols-2 lg:grid-cols-5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, company, sport..."
          className="border border-night/25 bg-chalk px-3 py-2 text-sm"
        />
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="border border-night/25 bg-chalk px-3 py-2 text-sm"
        >
          <option value="all">All Graduation Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              Class of {y}
            </option>
          ))}
        </select>
        <select
          value={sportFilter}
          onChange={(e) => setSportFilter(e.target.value)}
          className="border border-night/25 bg-chalk px-3 py-2 text-sm"
        >
          <option value="all">All Sports</option>
          {sports.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          className="border border-night/25 bg-chalk px-3 py-2 text-sm"
        >
          <option value="all">All Industries</option>
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 border border-night/15 bg-chalk px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em]">
          <input
            type="checkbox"
            checked={mentorOnly}
            onChange={(e) => setMentorOnly(e.target.checked)}
          />
          Mentorship Open
        </label>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="border border-dashed border-night/25 p-10 text-center text-sm text-slate">
          No alumni profiles match your directory filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((alum) => (
            <article
              key={alum.id}
              className="flex flex-col justify-between border border-night/15 bg-chalk-paper p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-flare-ink">
                    Class of {alum.graduation_year} ·{" "}
                    {alum.former_club_role ?? "Alumnus"}
                  </span>
                  <SampleBadge show={alum.is_sample} />
                </div>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase text-night">
                  {alum.full_name}
                </h3>
                {alum.designation || alum.company ? (
                  <p className="mt-1 text-sm font-medium text-night/85">
                    {[alum.designation, alum.company, alum.industry]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                {alum.sports.length > 0 ? (
                  <p className="mt-2 text-xs uppercase tracking-[0.1em] text-slate">
                    Sports: {alum.sports.join(", ")}
                  </p>
                ) : null}
                {alum.advice_post ? (
                  <p className="font-editorial mt-3 border-l-2 border-brass pl-3 text-sm text-night/80">
                    {alum.advice_post}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-night/10 pt-4">
                <span className="text-xs text-slate">
                  {alum.contact_email
                    ? `Unlocked Email: ${alum.contact_email}`
                    : "Contact shared after mentorship acceptance"}
                </span>
                {alum.mentorship_available ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRequestTarget(alum);
                      setReqStatus({ type: "idle" });
                    }}
                    className="bg-night px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night"
                  >
                    Request Mentorship
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Mentorship Request Modal */}
      {requestTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4"
        >
          <div className="w-full max-w-lg border border-night bg-chalk p-6">
            <div className="flex items-start justify-between border-b border-night/15 pb-3">
              <div>
                <h3 className="font-display text-3xl font-extrabold uppercase">
                  Mentorship Request
                </h3>
                <p className="text-xs text-slate">To: {requestTarget.full_name}</p>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                aria-label="Close"
                className="border border-night/25 p-1.5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={sendMentorshipRequest} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="mr-goal"
                  className="block text-xs font-bold uppercase tracking-[0.1em]"
                >
                  Mentorship Goal
                </label>
                <input
                  id="mr-goal"
                  name="goal"
                  required
                  minLength={5}
                  placeholder="e.g. Balancing sports captaincy with internship prep"
                  className="mt-1 w-full border border-night/25 bg-chalk-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="mr-msg"
                  className="block text-xs font-bold uppercase tracking-[0.1em]"
                >
                  Message
                </label>
                <textarea
                  id="mr-msg"
                  name="message"
                  rows={4}
                  required
                  minLength={20}
                  className="mt-1 w-full border border-night/25 bg-chalk-paper px-3 py-2 text-sm"
                />
              </div>
              {reqStatus.type === "error" ? (
                <p className="border border-flare bg-flare/10 p-3 text-xs text-flare-ink">
                  {reqStatus.message}
                </p>
              ) : null}
              {reqStatus.type === "success" ? (
                <p className="border border-night bg-night p-3 text-xs text-chalk">
                  {reqStatus.message}
                </p>
              ) : null}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRequestTarget(null)}
                  className="border border-night/25 px-4 py-2 text-xs font-bold uppercase"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={reqStatus.type === "submitting"}
                  className="bg-night px-5 py-2 text-xs font-bold uppercase text-chalk hover:bg-flare hover:text-night"
                >
                  {reqStatus.type === "submitting" ? "Sending..." : "Send Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
