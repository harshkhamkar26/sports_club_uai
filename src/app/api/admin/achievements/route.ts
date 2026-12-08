import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { achievementInputSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const { context, decision } = await requireApiAccess([
    "super_admin",
    "club_admin",
  ]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = achievementInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid achievement input" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: created, error } = await admin
    .from("achievements")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "achievement.created",
    target_table: "achievements",
    target_id: String((created as { id: string }).id),
    metadata: { title: parsed.data.title },
  });

  return NextResponse.json({ ok: true, achievement: created });
}
