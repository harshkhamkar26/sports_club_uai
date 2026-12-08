import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { siteSettingsUpdateSchema } from "@/lib/validation/schemas";

const SAMPLE_TABLES = [
  "results",
  "articles",
  "achievements",
  "events",
  "teams",
  "olympic_editions",
  "media",
  "sports",
  "documents",
  "alumni_profiles",
  "leadership_terms",
] as const;

export async function PATCH(request: Request) {
  const { context, decision } = await requireApiAccess(["super_admin"]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("site_settings")
    .update({
      allowed_email_domains: parsed.data.allowed_email_domains,
      max_open_mentorship_requests: parsed.data.max_open_mentorship_requests,
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "settings.updated",
    target_table: "site_settings",
    target_id: "1",
    metadata: parsed.data,
  });

  return NextResponse.json({ ok: true });
}

/**
 * One-click Super Admin action to purge all demonstration rows (is_sample = true).
 */
export async function DELETE() {
  const { context, decision } = await requireApiAccess(["super_admin"]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const admin = createSupabaseAdminClient();
  const summary: Record<string, number> = {};

  for (const table of SAMPLE_TABLES) {
    const { error, count } = await admin
      .from(table)
      .delete({ count: "exact" })
      .eq("is_sample", true);
    if (error) {
      return NextResponse.json(
        { error: `Failed purging ${table}: ${error.message}` },
        { status: 400 },
      );
    }
    summary[table] = count ?? 0;
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "sample.purged_admin",
    target_table: "all",
    target_id: "is_sample=true",
    metadata: summary,
  });

  return NextResponse.json({ ok: true, removed: summary });
}
