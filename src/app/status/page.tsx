import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AccountStatusPage() {
  const auth = await getAuthContext();

  if (auth.supabaseConfigured && !auth.userId) {
    redirect("/login");
  }
  if (auth.isApproved) {
    redirect("/portal");
  }

  const status = auth.profile?.approval_status ?? "pending";

  return (
    <section className="bg-chalk py-20">
      <div className="mx-auto max-w-lg border border-night/20 bg-chalk-paper p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-flare-ink">
          Membership Gate
        </span>
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-night">
          {status === "rejected" ? "Application Declined" : "Approval Pending"}
        </h1>

        {auth.profile ? (
          <div className="mt-4 space-y-2 border-y border-night/15 py-4 text-sm">
            <div>
              <strong>Name:</strong> {auth.profile.full_name}
            </div>
            <div>
              <strong>Email:</strong> {auth.profile.email}
            </div>
            <div>
              <strong>Student ID:</strong> {auth.profile.student_id || "—"}
            </div>
            <div>
              <strong>Status:</strong>{" "}
              <span className="uppercase font-bold text-flare-ink">{status}</span>
            </div>
            {status === "rejected" && auth.profile.rejection_reason ? (
              <div className="mt-2 border border-flare bg-flare/10 p-3 text-xs text-flare-ink">
                <strong>Reviewer note:</strong> {auth.profile.rejection_reason}
              </div>
            ) : null}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate">
            Pending and rejected accounts can access only this status page until
            approved by a Club Administrator or President.
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="bg-night px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk"
          >
            Return to Public Site
          </Link>
        </div>
      </div>
    </section>
  );
}
