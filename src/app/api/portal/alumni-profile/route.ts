import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { alumniProfileUpdateSchema } from "@/lib/validation/schemas";

export async function PUT(request: Request) {
  const { context, decision } = await requireApiAccess(["alumni", "super_admin"]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = alumniProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile update" },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("alumni_profiles")
    .update({
      ...parsed.data,
      linkedin_url: parsed.data.linkedin_url || null,
      contact_email: parsed.data.contact_email || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", context.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const { context, decision } = await requireApiAccess(["alumni"]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("alumni_profiles")
    .delete()
    .eq("id", context.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, deleted: true });
}
