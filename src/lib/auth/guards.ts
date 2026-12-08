import type { ProfileRecord, RoleSlug } from "@/types/database";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface AuthContext {
  supabaseConfigured: boolean;
  userId: string | null;
  email: string | null;
  profile: ProfileRecord | null;
  roles: RoleSlug[];
  isApproved: boolean;
}

export interface AccessDecision {
  ok: boolean;
  status: 200 | 401 | 403 | 503;
  reason?: string;
}

export const ADMIN_ROLES: RoleSlug[] = [
  "super_admin",
  "club_admin",
  "president",
  "alumni_manager",
  "content_editor",
];

/**
 * Pure RBAC + Approval Status evaluator (shared by server guards and unit tests).
 */
export function evaluateAccess(
  profile: Pick<ProfileRecord, "approval_status"> | null,
  roles: RoleSlug[],
  allowedRoles?: RoleSlug[],
): AccessDecision {
  if (!profile) {
    return { ok: false, status: 401, reason: "Authentication required" };
  }
  if (profile.approval_status !== "approved") {
    return {
      ok: false,
      status: 403,
      reason: `Account is ${profile.approval_status}; administrator approval is required`,
    };
  }
  if (allowedRoles && allowedRoles.length > 0) {
    const matched = roles.some((role) => allowedRoles.includes(role));
    if (!matched) {
      return {
        ok: false,
        status: 403,
        reason: "Insufficient role permissions",
      };
    }
  }
  return { ok: true, status: 200 };
}

export async function getAuthContext(): Promise<AuthContext> {
  if (!isSupabaseConfigured()) {
    return {
      supabaseConfigured: false,
      userId: null,
      email: null,
      profile: null,
      roles: [],
      isApproved: false,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabaseConfigured: true,
      userId: null,
      email: null,
      profile: null,
      roles: [],
      isApproved: false,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const { data: userRoles } = await supabase
    .from("user_roles")
    .select("roles(slug)")
    .eq("user_id", user.id);

  const roles: RoleSlug[] = [];
  if (Array.isArray(userRoles)) {
    for (const row of userRoles as unknown as Array<{ roles: { slug: RoleSlug } | null }>) {
      if (row.roles?.slug) {
        roles.push(row.roles.slug);
      }
    }
  }

  const typedProfile = (profile as ProfileRecord | null) ?? null;

  return {
    supabaseConfigured: true,
    userId: user.id,
    email: user.email ?? null,
    profile: typedProfile,
    roles,
    isApproved: typedProfile?.approval_status === "approved",
  };
}

export async function requireApiAccess(
  allowedRoles?: RoleSlug[],
): Promise<{ context: AuthContext; decision: AccessDecision }> {
  const context = await getAuthContext();
  if (!context.supabaseConfigured) {
    return {
      context,
      decision: {
        ok: false,
        status: 503,
        reason: "Database not configured. Add Supabase environment variables.",
      },
    };
  }

  const decision = evaluateAccess(context.profile, context.roles, allowedRoles);
  return { context, decision };
}
