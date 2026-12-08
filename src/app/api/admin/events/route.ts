import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { eventInputSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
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
  const parsed = eventInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid event input" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: created, error } = await admin
    .from("events")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "event.created",
    target_table: "events",
    target_id: String((created as { id: string }).id),
    metadata: { title: parsed.data.title, confirmed: parsed.data.is_date_confirmed },
  });

  return NextResponse.json({ ok: true, event: created });
}
