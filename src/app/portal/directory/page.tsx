import { getAuthContext } from "@/lib/auth/guards";
import { DirectoryClient } from "@/components/portal/DirectoryClient";
import { sanitizeAlumniForMemberDirectory } from "@/lib/data/computations";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AlumniProfileRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalDirectoryPage() {
  const auth = await getAuthContext();
  const supabase = await createSupabaseServerClient();

  const [{ data: rawAlumni }, { data: acceptedReqs }] = await Promise.all([
    supabase
      .from("alumni_profiles")
      .select("*, profiles(full_name)")
      .eq("is_hidden", false)
      .order("graduation_year", { ascending: false }),
    supabase
      .from("mentorship_requests")
      .select("alumnus_id")
      .eq("requester_id", auth.userId!)
      .eq("status", "accepted"),
  ]);

  const acceptedSet = new Set(
    ((acceptedReqs as Array<{ alumnus_id: string }> | null) ?? []).map(
      (r) => r.alumnus_id,
    ),
  );

  const hydrated: AlumniProfileRecord[] = (
    (rawAlumni as Array<Record<string, unknown>> | null) ?? []
  ).map((row) => {
    const profileObj = row.profiles as { full_name?: string } | null;
    const base: AlumniProfileRecord = {
      ...(row as unknown as AlumniProfileRecord),
      full_name: profileObj?.full_name ?? "UAI Alumnus",
    };
    return sanitizeAlumniForMemberDirectory(base, acceptedSet);
  });

  const { data: ownRow } = await supabase
    .from("alumni_profiles")
    .select("*, profiles(full_name)")
    .eq("id", auth.userId!)
    .maybeSingle();

  const ownProfile = ownRow
    ? {
        ...(ownRow as unknown as AlumniProfileRecord),
        full_name: auth.profile?.full_name ?? "Alumnus",
      }
    : null;

  return (
    <section className="bg-chalk py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-flare-ink">
            Approved Members Only · Respects Alumni Field Visibility
          </span>
          <h1 className="mt-1 font-display text-5xl font-extrabold uppercase text-night">
            Alumni Connect Directory
          </h1>
        </div>
        <DirectoryClient
          alumni={hydrated}
          isAlumnusSelf={auth.roles.includes("alumni")}
          ownProfile={ownProfile}
        />
      </div>
    </section>
  );
}
