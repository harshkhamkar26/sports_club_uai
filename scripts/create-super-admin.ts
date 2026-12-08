try {
  process.loadEnvFile?.(".env.local");
} catch {
  // Rely on environment variables already loaded
}
import { createSupabaseAdminClient } from "../src/lib/supabase/admin";

async function createSuperAdmin() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const fullName = process.env.BOOTSTRAP_ADMIN_NAME || "UAI Club Super Admin";

  if (!email || !password || password.length < 12) {
    throw new Error(
      "Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD (at least 12 characters) in your environment.",
    );
  }

  const supabase = createSupabaseAdminClient();

  const { data: userData, error: createErr } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (createErr) throw createErr;
  const userId = userData.user.id;

  const { error: profErr } = await supabase.from("profiles").upsert({
    id: userId,
    account_type: "student",
    full_name: fullName,
    email,
    approval_status: "approved",
    approved_at: new Date().toISOString(),
  });
  if (profErr) throw profErr;

  const { data: roleRow, error: roleErr } = await supabase
    .from("roles")
    .select("id")
    .eq("slug", "super_admin")
    .single();
  if (roleErr || !roleRow) throw roleErr ?? new Error("super_admin role missing");

  const { error: assignErr } = await supabase.from("user_roles").upsert({
    user_id: userId,
    role_id: roleRow.id,
  });
  if (assignErr) throw assignErr;

  await supabase.from("audit_log").insert({
    actor_id: userId,
    action: "super_admin.bootstrapped",
    target_table: "profiles",
    target_id: userId,
    metadata: { email },
  });

  console.log(`Super Admin created and approved for ${email} (${userId}).`);
}

createSuperAdmin().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
