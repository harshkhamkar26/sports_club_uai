import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const updateLeadershipSchema = z.object({
  id: z.string().uuid(),
  introduction: z.string().trim().max(2000).nullable().optional(),
  contributions: z.string().trim().max(2000).nullable().optional(),
  achievements_summary: z.string().trim().max(2000).nullable().optional(),
  tenure_memories: z.string().trim().max(2000).nullable().optional(),
  pronoun_confirmed: z.string().trim().max(40).nullable().optional(),
});

export async function PATCH(request: Request) {
  const { context, decision } = await requireApiAccess([
    "super_admin",
    "club_admin",
    "president",
  ]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = updateLeadershipSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid leadership update" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { id, ...fields } = parsed.data;
  const { error } = await admin
    .from("leadership_terms")
    .update({
      ...fields,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "leadership.updated",
    target_table: "leadership_terms",
    target_id: id,
    metadata: {},
  });

  return NextResponse.json({ ok: true });
}
