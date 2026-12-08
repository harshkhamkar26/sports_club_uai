"use client";

import { useEffect, useState } from "react";
import type { MentorshipRequestRecord } from "@/types/database";

export default function PortalMentorshipPage() {
  const [requests, setRequests] = useState<MentorshipRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  async function loadRequests() {
    setLoading(true);
    try {
      const res = await fetch("/api/portal/mentorship");
      const data = (await res.json()) as {
        requests?: MentorshipRequestRecord[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Unable to load mentorship requests");
      } else {
        setRequests(data.requests ?? []);
      }
    } catch {
      setError("Network error loading mentorship inbox.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRequests();
  }, []);

  async function respond(requestId: string, decision: "accepted" | "declined") {
    setActionMsg(null);
    const res = await fetch("/api/portal/mentorship", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request_id: requestId, decision }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Failed updating mentorship status");
      return;
    }
    setActionMsg(`Request marked as ${decision}.`);
    await loadRequests();
  }

  return (
    <section className="bg-chalk py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-flare-ink">
          Alumni Connect · Consent-Gated Contact Reveal
        </span>
        <h1 className="mt-1 font-display text-5xl font-extrabold uppercase text-night">
          Mentorship Requests
        </h1>
        <p className="mt-2 text-sm text-slate">
          Contact details are revealed only after an alumnus accepts a request.
        </p>

        {actionMsg ? (
          <p className="mt-4 border border-night bg-night p-3 text-xs text-chalk">
            {actionMsg}
          </p>
        ) : null}
        {error ? (
          <p className="mt-4 border border-flare bg-flare/10 p-3 text-xs text-flare-ink">
            {error}
          </p>
        ) : null}

        {loading ? (
          <p className="mt-8 text-sm text-slate">Loading requests...</p>
        ) : requests.length === 0 ? (
          <div className="mt-8 border border-dashed border-night/25 bg-chalk-paper p-8 text-sm text-slate">
            No mentorship requests sent or received yet. Browse the Alumni
            Directory to connect.
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {requests.map((req) => (
              <article
                key={req.id}
                className="border border-night/15 bg-chalk-paper p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-night px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-chalk">
                    Status: {req.status}
                  </span>
                  <span className="text-xs text-slate">
                    {new Date(req.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-3xl font-extrabold uppercase text-night">
                  {req.goal}
                </h2>
                <p className="font-editorial mt-2 text-sm text-night/85">
                  {req.message}
                </p>

                {req.status === "accepted" &&
                (req.unlocked_contact_email || req.unlocked_linkedin_url) ? (
                  <div className="mt-4 border-l-2 border-brass bg-chalk p-3 text-xs">
                    <strong className="uppercase tracking-[0.1em] text-brass">
                      Unlocked Contact Details:
                    </strong>{" "}
                    {req.unlocked_contact_email ?? ""}{" "}
                    {req.unlocked_linkedin_url ? (
                      <a
                        href={req.unlocked_linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 font-bold underline"
                      >
                        LinkedIn ↗
                      </a>
                    ) : null}
                  </div>
                ) : null}

                {req.status === "pending" ? (
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => respond(req.id, "accepted")}
                      className="bg-night px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night"
                    >
                      Accept (If Alumnus)
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(req.id, "declined")}
                      className="border border-night/25 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-night"
                    >
                      Decline
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
