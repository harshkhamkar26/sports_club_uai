import { DocumentsClient } from "@/components/portal/DocumentsClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DocumentRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PortalDocumentsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("documents")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <section className="bg-chalk py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-flare-ink">
          Private Storage · Expiring 5-Minute Signed Links
        </span>
        <h1 className="mt-1 font-display text-5xl font-extrabold uppercase text-night">
          Member Documents
        </h1>
        <p className="mt-2 mb-8 text-sm text-slate">
          Documents are stored in a private bucket and never served via
          permanent public URLs.
        </p>

        <DocumentsClient documents={(data as DocumentRecord[] | null) ?? []} />
      </div>
    </section>
  );
}
