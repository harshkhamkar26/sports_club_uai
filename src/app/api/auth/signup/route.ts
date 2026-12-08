import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { isAllowedUniversityEmail, signupSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`signup:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please wait and try again." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid signup form fields" },
      { status: 400 },
    );
  }

  if (!isSupabaseConfigured() || !isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: settings } = await admin
    .from("site_settings")
    .select("allowed_email_domains")
    .eq("id", 1)
    .maybeSingle();

  const allowedDomains =
    (settings as { allowed_email_domains?: string[] } | null)
      ?.allowed_email_domains ?? ["universalai.in", "uai.edu.in"];

  if (!isAllowedUniversityEmail(parsed.data.email, allowedDomains)) {
    return NextResponse.json(
      {
        error: `Use an approved university email domain (${allowedDomains.join(", ")}). Alumni join via invitation from the Alumni Manager.`,
      },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sports-club-uai.vercel.app";

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/verify-email`,
      data: {
        full_name: parsed.data.full_name,
      },
    },
  });

  if (signUpError || !signUpData.user) {
    return NextResponse.json(
      { error: signUpError?.message ?? "Unable to create account" },
      { status: 400 },
    );
  }

  // Insert profile strictly as pending; self_declared_club_role grants ZERO permissions.
  const { error: profileError } = await admin.from("profiles").upsert({
    id: signUpData.user.id,
    account_type: "student",
    full_name: parsed.data.full_name,
    email: parsed.data.email,
    student_id: parsed.data.student_id,
    academic_year: parsed.data.academic_year,
    department: parsed.data.department,
    self_declared_club_role: parsed.data.self_declared_club_role || null,
    approval_status: "pending",
  });

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    message:
      "Verification email sent. Confirm your email, then wait for administrator approval.",
  });
}
