"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function AlumniInviteAcceptPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/auth/alumni-accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: params.token,
          password: String(fd.get("password") ?? ""),
          graduation_year: Number(fd.get("graduation_year") ?? 2024),
          former_club_role: String(fd.get("former_club_role") ?? ""),
          sports: String(fd.get("sports") ?? ""),
          public_spotlight_consent: fd.get("public_spotlight_consent") === "on",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to accept invitation");
        setLoading(false);
        return;
      }
      router.push("/login");
    } catch {
      setError("Network error accepting invitation.");
      setLoading(false);
    }
  }

  return (
    <section className="bg-chalk py-16">
      <div className="mx-auto max-w-lg border border-night/20 bg-chalk-paper p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
          Alumni Connect Invitation
        </span>
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
          Activate Alumni Account
        </h1>
        <p className="mt-2 text-sm text-slate">
          Complete your graduation cohort profile. You retain full control over
          field visibility, spotlight consent, and profile hiding at all times.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="al-grad"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Graduation Year
            </label>
            <input
              id="al-grad"
              name="graduation_year"
              type="number"
              required
              min={2010}
              max={2035}
              defaultValue={2024}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="al-role"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Former Club Role
            </label>
            <input
              id="al-role"
              name="former_club_role"
              placeholder="e.g. Athletics Captain"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="al-sports"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Sports (comma-separated)
            </label>
            <input
              id="al-sports"
              name="sports"
              placeholder="Athletics, Basketball"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="al-pass"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Choose Password
            </label>
            <input
              id="al-pass"
              name="password"
              type="password"
              required
              minLength={8}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 border border-night/15 bg-chalk p-3 text-xs text-night/85">
            <input type="checkbox" name="public_spotlight_consent" />
            <span>
              I consent to having my profile considered for public Alumni
              Spotlight stories on <code>/alumni</code> (you can revoke this at
              any time).
            </span>
          </label>

          {error ? (
            <p className="border border-flare bg-flare/10 p-3 text-xs text-flare-ink">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-night py-3 text-xs font-bold uppercase tracking-[0.14em] text-chalk hover:bg-flare hover:text-night"
          >
            {loading ? "Activating..." : "Complete Alumni Onboarding"}
          </button>
        </form>
      </div>
    </section>
  );
}
