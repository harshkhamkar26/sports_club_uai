"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(formData.get("email") ?? "") }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to send reset email");
      } else {
        setMessage(data.message ?? "Password reset instructions sent.");
      }
    } catch {
      setError("Network error requesting password reset.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-chalk py-16">
      <div className="mx-auto max-w-md border border-night/20 bg-chalk-paper p-8">
        <h1 className="font-display text-4xl font-extrabold uppercase text-night">
          Reset Password
        </h1>
        <p className="mt-2 text-sm text-slate">
          Enter your registered club email address to receive a password reset
          link.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="fp-email"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Email
            </label>
            <input
              id="fp-email"
              name="email"
              type="email"
              required
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2.5 text-sm"
            />
          </div>

          {error ? (
            <p className="border border-flare bg-flare/10 p-3 text-xs text-flare-ink">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="border border-night bg-night p-3 text-xs text-chalk">
              {message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-night py-3 text-xs font-bold uppercase tracking-[0.14em] text-chalk hover:bg-flare hover:text-night"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <div className="mt-5 text-xs">
          <Link href="/login" className="font-bold text-night hover:text-flare-ink">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}
