import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { olympicResultInputSchema } from "@/lib/validation/schemas";

const updateTieBreakSchema = z.object({
  edition_id: z.string().uuid(),
  tie_break_rule: z.enum([
    "gold_first",
    "points_then_gold",
    "total_medals_then_gold",
  ]),
  tie_break_description: z.string().trim().min(10).max(400),
});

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
  const parsed = olympicResultInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid Olympic result" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: created, error } = await admin
    .from("results")
    .insert({
      ...parsed.data,
      entered_by: context.userId,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "olympics.result_entered",
    target_table: "results",
    target_id: String((created as { id: string }).id),
    metadata: {
      edition_id: parsed.data.edition_id,
      team_id: parsed.data.team_id,
      medal: parsed.data.medal,
    },
  });

  return NextResponse.json({ ok: true, result: created });
}

export async function PATCH(request: Request) {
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
  const parsed = updateTieBreakSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid tie-break update" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("olympic_editions")
    .update({
      tie_break_rule: parsed.data.tie_break_rule,
      tie_break_description: parsed.data.tie_break_description,
    })
    .eq("id", parsed.data.edition_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "olympics.tie_break_updated",
    target_table: "olympic_editions",
    target_id: parsed.data.edition_id,
    metadata: { tie_break_rule: parsed.data.tie_break_rule },
  });

  return NextResponse.json({ ok: true });
}
