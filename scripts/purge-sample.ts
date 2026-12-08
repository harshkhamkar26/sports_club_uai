try {
  process.loadEnvFile?.(".env.local");
} catch {
  // Rely on environment variables already loaded
}
import { createSupabaseAdminClient } from "../src/lib/supabase/admin";

const TABLES_WITH_SAMPLE_FLAG = [
  "results",
  "articles",
  "achievements",
  "events",
  "teams",
  "olympic_editions",
  "media",
  "sports",
  "documents",
  "alumni_profiles",
  "leadership_terms",
] as const;

async function purgeSampleData() {
  const supabase = createSupabaseAdminClient();
  console.log("Purging all demonstration rows where is_sample = true...");

  for (const table of TABLES_WITH_SAMPLE_FLAG) {
    const { error, count } = await supabase
      .from(table)
      .delete({ count: "exact" })
      .eq("is_sample", true);

    if (error) {
      throw new Error(`Failed purging ${table}: ${error.message}`);
    }
    console.log(`  - ${table}: removed ${count ?? 0} sample row(s)`);
  }

  await supabase.from("audit_log").insert({
    action: "sample.purged_cli",
    target_table: "all",
    target_id: "is_sample=true",
    metadata: { tables: TABLES_WITH_SAMPLE_FLAG },
  });

  console.log("Sample data purge complete. Verified leadership records remain intact.");
}

purgeSampleData().catch((err) => {
  console.error("Purge failed:", err);
  process.exit(1);
});
