import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";

const acceptInviteSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(128),
  graduation_year: z.coerce.number().int().min(2010).max(2035),
  former_club_role: z.string().trim().max(100).optional().default(""),
  sports: z.string().trim().optional().default(""),
  public_spotlight_consent: z.boolean().default(false),
});

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase admin configuration missing." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = acceptInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid onboarding input" },
      { status: 400 },
    );
  }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const admin = createSupabaseAdminClient();

  const { data: invite } = await admin
    .from("alumni_invitations")
    .select("*")
    .eq("token_hash", tokenHash)
    .is("accepted_at", null)
    .maybeSingle();

  if (!invite) {
    return NextResponse.json(
      { error: "Invitation link is invalid or has already been used." },
      { status: 404 },
    );
  }

  const typedInvite = invite as {
    id: string;
    email: string;
    full_name: string;
    expires_at: string;
  };

  if (new Date(typedInvite.expires_at).getTime() < Date.now()) {
    return NextResponse.json(
      { error: "This invitation link has expired." },
      { status: 410 },
    );
  }

  const { data: userCreated, error: userErr } = await admin.auth.admin.createUser({
    email: typedInvite.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: typedInvite.full_name },
  });

  if (userErr || !userCreated.user) {
    return NextResponse.json(
      { error: userErr?.message ?? "Unable to create alumni user" },
      { status: 400 },
    );
  }

  const userId = userCreated.user.id;

  await admin.from("profiles").upsert({
    id: userId,
    account_type: "alumni",
    full_name: typedInvite.full_name,
    email: typedInvite.email,
    approval_status: "approved",
    approved_at: new Date().toISOString(),
  });

  const { data: alumniRole } = await admin
    .from("roles")
    .select("id")
    .eq("slug", "alumni")
    .single();

  if (alumniRole) {
    await admin.from("user_roles").upsert({
      user_id: userId,
      role_id: (alumniRole as { id: string }).id,
    });
  }

  const sportsArr = parsed.data.sports
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  await admin.from("alumni_profiles").upsert({
    id: userId,
    graduation_year: parsed.data.graduation_year,
    former_club_role: parsed.data.former_club_role || null,
    sports: sportsArr,
    contact_email: typedInvite.email,
    public_spotlight_consent: parsed.data.public_spotlight_consent,
    is_spotlight_curated: false,
    is_hidden: false,
  });

  await admin
    .from("alumni_invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", typedInvite.id);

  await admin.from("audit_log").insert({
    actor_id: userId,
    action: "alumni.invite_accepted",
    target_table: "alumni_profiles",
    target_id: userId,
    metadata: { email: typedInvite.email },
  });

  return NextResponse.json({
    ok: true,
    message: "Alumni account created. You can now sign in to your profile.",
  });
}
