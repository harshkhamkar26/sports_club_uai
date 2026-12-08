import { AdminConsole } from "@/components/admin/AdminConsole";
import { getAuthContext } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  AuditLogRecord,
  EventRecord,
  LeadershipTermRecord,
  OlympicEditionRecord,
  OlympicTeamRecord,
  ProfileRecord,
  SiteSettingsRecord,
  SportRecord,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const auth = await getAuthContext();
  const admin = createSupabaseAdminClient();

  const [
    membersRes,
    leadershipRes,
    editionsRes,
    teamsRes,
    eventsRes,
    sportsRes,
    settingsRes,
    auditRes,
  ] = await Promise.all([
    admin.from("profiles").select("*").order("created_at", { ascending: false }),
    admin.from("leadership_terms").select("*").order("sort_order", { ascending: true }),
    admin.from("olympic_editions").select("*").order("year", { ascending: false }),
    admin.from("teams").select("*").order("name", { ascending: true }),
    admin.from("events").select("*").order("starts_at", { ascending: true }),
    admin.from("sports").select("*").order("name", { ascending: true }),
    admin.from("site_settings").select("*").eq("id", 1).single(),
    admin
      .from("audit_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  return (
    <AdminConsole
      roles={auth.roles}
      members={(membersRes.data as ProfileRecord[] | null) ?? []}
      leadership={(leadershipRes.data as LeadershipTermRecord[] | null) ?? []}
      editions={(editionsRes.data as OlympicEditionRecord[] | null) ?? []}
      teams={(teamsRes.data as OlympicTeamRecord[] | null) ?? []}
      events={(eventsRes.data as EventRecord[] | null) ?? []}
      sports={(sportsRes.data as SportRecord[] | null) ?? []}
      settings={settingsRes.data as SiteSettingsRecord}
      auditLogs={(auditRes.data as AuditLogRecord[] | null) ?? []}
    />
  );
}
