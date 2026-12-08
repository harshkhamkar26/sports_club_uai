import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalNav } from "@/components/portal/PortalNav";
import { getAuthContext } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Member Portal",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthContext();

  if (!auth.supabaseConfigured) {
    return (
      <section className="bg-chalk py-16">
        <div className="mx-auto max-w-2xl border border-night/20 bg-chalk-paper p-8">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-flare-ink">
            Member Portal · Configuration Required
          </span>
          <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
            Connect Supabase To Activate Portal
          </h1>
          <p className="font-editorial mt-4 text-base text-night/80">
            The Member Portal, Alumni Directory, Mentorship flow, and Private
            Document downloads are wired to Supabase PostgreSQL, Auth, and RLS.
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> in Vercel Environment
            Variables and run the SQL migrations in{" "}
            <code>supabase/migrations/</code>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/alumni"
              className="bg-night px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk"
            >
              View Public Alumni Spotlights
            </Link>
            <Link
              href="/"
              className="border border-night/25 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-night"
            >
              Return Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!auth.userId) {
    redirect("/login");
  }
  if (!auth.isApproved) {
    redirect("/status");
  }

  return (
    <div>
      <PortalNav roles={auth.roles} />
      {children}
    </div>
  );
}
