import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { memberApprovalSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { decision } = await requireApiAccess([
    "super_admin",
    "club_admin",
    "president",
  ]);
  if (!decision.ok) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ members: data ?? [] });
}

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
  const parsed = memberApprovalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid approval request" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const now = new Date().toISOString();

  const { error: updateErr } = await admin
    .from("profiles")
    .update({
      approval_status: parsed.data.decision,
      rejection_reason:
        parsed.data.decision === "rejected"
          ? parsed.data.rejection_reason || "Not approved by reviewer"
          : null,
      approved_by: context.userId,
      approved_at: parsed.data.decision === "approved" ? now : null,
      updated_at: now,
    })
    .eq("id", parsed.data.profile_id);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 400 });
  }

  if (parsed.data.decision === "approved") {
    const { data: memberRole } = await admin
      .from("roles")
      .select("id")
      .eq("slug", "member")
      .single();
    if (memberRole) {
      await admin.from("user_roles").upsert({
        user_id: parsed.data.profile_id,
        role_id: (memberRole as { id: string }).id,
        assigned_by: context.userId,
      });
    }
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: `member.${parsed.data.decision}`,
    target_table: "profiles",
    target_id: parsed.data.profile_id,
    metadata: { rejection_reason: parsed.data.rejection_reason || null },
  });

  return NextResponse.json({ ok: true, status: parsed.data.decision });
}
