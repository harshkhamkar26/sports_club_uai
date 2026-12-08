"use client";

import { useState } from "react";

export function EventRsvpButton({
  eventId,
  initialStatus,
}: {
  eventId: string;
  initialStatus: "registered" | "withdrawn" | null;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setLoading(true);
    setError(null);
    const nextStatus = status === "registered" ? "withdrawn" : "registered";

    try {
      const res = await fetch("/api/portal/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: eventId, status: nextStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to update RSVP");
      } else {
        setStatus(nextStatus);
      }
    } catch {
      setError("Network error updating registration");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${
          status === "registered"
            ? "border-flare bg-flare text-night"
            : "border-night bg-night text-chalk hover:bg-flare hover:border-flare hover:text-night"
        }`}
      >
        {loading
          ? "Updating..."
          : status === "registered"
            ? "Registered (Withdraw)"
            : "Register Participation"}
      </button>
      {error ? <p className="mt-1 text-xs text-flare-ink">{error}</p> : null}
    </div>
  );
}
