"use client";

import Link from "next/link";
import { useState } from "react";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      full_name: String(formData.get("full_name") ?? ""),
      email: String(formData.get("email") ?? ""),
      student_id: String(formData.get("student_id") ?? ""),
      academic_year: String(formData.get("academic_year") ?? ""),
      department: String(formData.get("department") ?? ""),
      self_declared_club_role: String(
        formData.get("self_declared_club_role") ?? "",
      ),
      password: String(formData.get("password") ?? ""),
      confirm_password: String(formData.get("confirm_password") ?? ""),
    };

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Signup failed");
        setLoading(false);
        return;
      }
      setSuccess(
        data.message ??
          "Verification email sent. Confirm your email and await admin approval.",
      );
      setLoading(false);
    } catch {
      setError("Network error submitting verification request.");
      setLoading(false);
    }
  }

  return (
    <section className="bg-chalk py-14">
      <div className="mx-auto max-w-xl border border-night/20 bg-chalk-paper p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
          Student Account Verification
        </span>
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
          Member Registration
        </h1>
        <p className="mt-2 text-sm text-slate">
          Requires an approved Universal AI University email domain, email
          verification, and administrator approval. Role descriptions entered
          here are informational only and grant zero elevated permissions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="su-name"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Full Name
            </label>
            <input
              id="su-name"
              name="full_name"
              required
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="su-email"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              University Email
            </label>
            <input
              id="su-email"
              name="email"
              type="email"
              required
              placeholder="name@universalai.in"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="su-id"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Student ID
            </label>
            <input
              id="su-id"
              name="student_id"
              required
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="su-year"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Academic Year
            </label>
            <input
              id="su-year"
              name="academic_year"
              required
              placeholder="e.g. 2026-27"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="su-dept"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Department
            </label>
            <input
              id="su-dept"
              name="department"
              required
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="su-role"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Club Role (Info Only)
            </label>
            <input
              id="su-role"
              name="self_declared_club_role"
              placeholder="e.g. Track Sprinter"
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="su-pass"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Password
            </label>
            <input
              id="su-pass"
              name="password"
              type="password"
              required
              minLength={8}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="su-confirm"
              className="block text-xs font-bold uppercase tracking-[0.1em]"
            >
              Confirm Password
            </label>
            <input
              id="su-confirm"
              name="confirm_password"
              type="password"
              required
              minLength={8}
              className="mt-1 w-full border border-night/25 bg-chalk px-3 py-2 text-sm"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="sm:col-span-2 border border-flare bg-flare/10 p-3 text-xs font-medium text-flare-ink"
            >
              {error}
            </p>
          ) : null}

          {success ? (
            <p className="sm:col-span-2 border border-night bg-night p-3 text-xs font-medium text-chalk">
              {success}
            </p>
          ) : null}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-night py-3 text-xs font-bold uppercase tracking-[0.14em] text-chalk hover:bg-flare hover:text-night disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit For Approval"}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-night/15 pt-4 text-xs text-slate">
          Already verified?{" "}
          <Link href="/login" className="font-bold text-night hover:text-flare-ink">
            Sign in →
          </Link>
        </div>
      </div>
    </section>
  );
}
