import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { alumniInvitationSchema } from "@/lib/validation/schemas";

const curateSchema = z.object({
  alumnus_id: z.string().uuid(),
  is_spotlight_curated: z.boolean(),
});

export async function POST(request: Request) {
  const { context, decision } = await requireApiAccess([
    "super_admin",
    "alumni_manager",
  ]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = alumniInvitationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid invitation" },
      { status: 400 },
    );
  }

  const rawToken = randomBytes(24).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("alumni_invitations").insert({
    email: parsed.data.email,
    full_name: parsed.data.full_name,
    token_hash: tokenHash,
    expires_at: expiresAt,
    invited_by: context.userId,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "alumni.invited",
    target_table: "alumni_invitations",
    target_id: parsed.data.email,
    metadata: { full_name: parsed.data.full_name },
  });

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sports-club-uai.vercel.app";

  return NextResponse.json({
    ok: true,
    inviteUrl: `${siteUrl}/alumni-invite/${rawToken}`,
    expiresAt,
  });
}

export async function PATCH(request: Request) {
  const { context, decision } = await requireApiAccess([
    "super_admin",
    "alumni_manager",
  ]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = curateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid curation payload" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: alum } = await admin
    .from("alumni_profiles")
    .select("public_spotlight_consent")
    .eq("id", parsed.data.alumnus_id)
    .single();

  if (
    parsed.data.is_spotlight_curated &&
    !(alum as { public_spotlight_consent?: boolean } | null)?.public_spotlight_consent
  ) {
    return NextResponse.json(
      { error: "Cannot curate an alumnus onto public /alumni without their consent." },
      { status: 400 },
    );
  }

  const { error } = await admin
    .from("alumni_profiles")
    .update({ is_spotlight_curated: parsed.data.is_spotlight_curated })
    .eq("id", parsed.data.alumnus_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: "alumni.spotlight_updated",
    target_table: "alumni_profiles",
    target_id: parsed.data.alumnus_id,
    metadata: { curated: parsed.data.is_spotlight_curated },
  });

  return NextResponse.json({ ok: true });
}
