import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { passBatonSchema } from "@/lib/validation/schemas";

const assignRoleSchema = z.object({
  user_id: z.string().uuid(),
  role_slug: z.enum([
    "super_admin",
    "club_admin",
    "president",
    "alumni_manager",
    "content_editor",
    "member",
    "alumni",
  ]),
  action: z.enum(["grant", "revoke"]),
});

export async function POST(request: Request) {
  const { context, decision } = await requireApiAccess(["super_admin"]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = assignRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role assignment" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: roleRow } = await admin
    .from("roles")
    .select("id")
    .eq("slug", parsed.data.role_slug)
    .single();

  if (!roleRow) {
    return NextResponse.json({ error: "Role not found" }, { status: 404 });
  }

  const roleId = (roleRow as { id: string }).id;

  if (parsed.data.action === "grant") {
    const { error } = await admin.from("user_roles").upsert({
      user_id: parsed.data.user_id,
      role_id: roleId,
      assigned_by: context.userId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else {
    const { error } = await admin
      .from("user_roles")
      .delete()
      .eq("user_id", parsed.data.user_id)
      .eq("role_id", roleId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: `role.${parsed.data.action}`,
    target_table: "user_roles",
    target_id: parsed.data.user_id,
    metadata: { role_slug: parsed.data.role_slug },
  });

  return NextResponse.json({ ok: true });
}

/**
 * Guided "Pass the Baton" action: archives outgoing president tenure and transfers access.
 */
export async function PUT(request: Request) {
  const { context, decision } = await requireApiAccess(["super_admin"]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = passBatonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid baton handover payload" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();

  const { data: outgoing } = await admin
    .from("leadership_terms")
    .select("*")
    .eq("id", parsed.data.outgoing_term_id)
    .single();

  if (!outgoing) {
    return NextResponse.json({ error: "Outgoing president term not found" }, { status: 404 });
  }

  const outgoingRow = outgoing as {
    id: string;
    person_name: string;
    start_year: number | null;
    sort_order: number;
    profile_id: string | null;
  };

  // 1. Archive outgoing term
  await admin
    .from("leadership_terms")
    .update({
      is_current: false,
      tenure_label: String(outgoingRow.start_year ?? parsed.data.start_year - 1),
      end_year: parsed.data.start_year,
      updated_at: new Date().toISOString(),
    })
    .eq("id", outgoingRow.id);

  // 2. Create incoming president term
  const { data: newTerm, error: insertErr } = await admin
    .from("leadership_terms")
    .insert({
      role_type: "president",
      person_name: parsed.data.incoming_person_name,
      tenure_label: parsed.data.new_tenure_label,
      start_year: parsed.data.start_year,
      is_current: true,
      sort_order: (outgoingRow.sort_order ?? 5) + 1,
      profile_id: parsed.data.incoming_profile_id ?? null,
      is_verified: true,
      is_sample: false,
    })
    .select("*")
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 400 });
  }

  // 3. Transfer president role if profile IDs exist
  const { data: presRole } = await admin
    .from("roles")
    .select("id")
    .eq("slug", "president")
    .single();

  if (presRole) {
    const presRoleId = (presRole as { id: string }).id;
    if (outgoingRow.profile_id) {
      await admin
        .from("user_roles")
        .delete()
        .eq("user_id", outgoingRow.profile_id)
        .eq("role_id", presRoleId);
    }
    if (parsed.data.incoming_profile_id) {
      await admin.from("user_roles").upsert({
        user_id: parsed.data.incoming_profile_id,
        role_id: presRoleId,
        assigned_by: context.userId,
      });
    }
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "baton.passed",
    target_table: "leadership_terms",
    target_id: String((newTerm as { id: string }).id),
    metadata: {
      outgoing_president: outgoingRow.person_name,
      incoming_president: parsed.data.incoming_person_name,
      start_year: parsed.data.start_year,
    },
  });

  return NextResponse.json({ ok: true, term: newTerm });
}
