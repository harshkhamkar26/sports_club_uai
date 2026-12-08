import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <section className="bg-chalk py-20">
      <div className="mx-auto max-w-lg border border-night/20 bg-chalk-paper p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
          Step 01 · Email Verification
        </span>
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
          Check Your University Inbox
        </h1>
        <p className="font-editorial mt-4 text-base text-night/85">
          Once you confirm your email link, your account enters the Club
          Administrator approval queue. While pending, you may sign in to view
          your verification status page.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/login"
            className="bg-night px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night"
          >
            Go to Sign In
          </Link>
          <Link
            href="/"
            className="border border-night/25 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-night"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
