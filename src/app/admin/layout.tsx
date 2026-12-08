import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ADMIN_ROLES, getAuthContext } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Club Administration",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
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
            Admin System · Configuration Required
          </span>
          <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
            Connect Supabase To Activate Admin
          </h1>
          <p className="font-editorial mt-4 text-base text-night/80">
            Role-based administration (<code>super_admin</code>,{" "}
            <code>club_admin</code>, <code>president</code>,{" "}
            <code>alumni_manager</code>, <code>content_editor</code>) enforces
            server and database RLS checks. Add your Supabase environment
            variables, run migrations, and bootstrap your first Super Admin via{" "}
            <code>npm run db:create-super-admin</code>.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="bg-night px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk"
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

  const hasAdminRole = auth.roles.some((r) => ADMIN_ROLES.includes(r));
  if (!hasAdminRole) {
    return (
      <section className="bg-chalk py-20">
        <div className="mx-auto max-w-lg border border-flare bg-chalk-paper p-8">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-flare-ink">
            403 · Permission Denied
          </span>
          <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
            Administrator Role Required
          </h1>
          <p className="mt-3 text-sm text-night/80">
            Your account is approved as a Member, which does not grant access to
            the club administration console.
          </p>
          <div className="mt-6">
            <Link
              href="/portal"
              className="bg-night px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk"
            >
              Go to Member Portal
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <div>{children}</div>;
}
