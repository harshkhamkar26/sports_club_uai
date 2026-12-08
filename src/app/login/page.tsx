"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      remember_me: formData.get("remember_me") === "on",
    };

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Unable to sign in");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/portal");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <section className="bg-chalk py-16">
      <div className="mx-auto max-w-md border border-night/20 bg-chalk-paper p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
          Member &amp; Alumni Access
        </span>
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
          Sign In
        </h1>
        <p className="mt-2 text-sm text-slate">
          Sign in with your verified university email (or invited personal email
          for Alumni accounts).
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-night/80">
              <input type="checkbox" name="remember_me" defaultChecked />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="font-semibold text-flare-ink hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {error ? (
            <p
              role="alert"
              className="border border-flare bg-flare/10 p-3 text-xs font-medium text-flare-ink"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-night py-3 text-xs font-bold uppercase tracking-[0.14em] text-chalk hover:bg-flare hover:text-night disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-night/15 pt-4 text-xs text-slate">
          Need member verification?{" "}
          <Link
            href="/signup"
            className="font-bold uppercase tracking-[0.1em] text-night hover:text-flare-ink"
          >
            Request Student Account →
          </Link>
        </div>
      </div>
    </section>
  );
}
