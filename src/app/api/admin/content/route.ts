import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { articleInputSchema } from "@/lib/validation/schemas";

const resolveRemovalSchema = z.object({
  request_id: z.string().uuid(),
  decision: z.enum(["removed", "declined"]),
  media_id: z.string().uuid(),
});

export async function POST(request: Request) {
  const { context, decision } = await requireApiAccess([
    "super_admin",
    "club_admin",
    "content_editor",
    "president",
  ]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = articleInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid article fields" },
      { status: 400 },
    );
  }

  const isPresidentOnly =
    context.roles.includes("president") &&
    !context.roles.some((r) =>
      ["super_admin", "club_admin", "content_editor"].includes(r),
    );
  if (isPresidentOnly && parsed.data.category !== "announcement") {
    return NextResponse.json(
      { error: "Presidents without Content Editor role may only publish announcements." },
      { status: 403 },
    );
  }

  const admin = createSupabaseAdminClient();
  const publishedAt =
    parsed.data.status === "published"
      ? parsed.data.published_at ?? new Date().toISOString()
      : parsed.data.published_at ?? null;

  const { data: article, error } = await admin
    .from("articles")
    .insert({
      ...parsed.data,
      author_id: context.userId,
      published_at: publishedAt,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: `article.${parsed.data.status}`,
    target_table: "articles",
    target_id: String((article as { id: string }).id),
    metadata: { slug: parsed.data.slug, title: parsed.data.title },
  });

  return NextResponse.json({ ok: true, article });
}

export async function PATCH(request: Request) {
  const { context, decision } = await requireApiAccess([
    "super_admin",
    "club_admin",
    "content_editor",
  ]);
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Forbidden" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = resolveRemovalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid resolution payload" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  await admin
    .from("media_removal_requests")
    .update({
      status: parsed.data.decision,
      reviewed_by: context.userId,
    })
    .eq("id", parsed.data.request_id);

  if (parsed.data.decision === "removed") {
    await admin.from("media").delete().eq("id", parsed.data.media_id);
  }

  await admin.from("audit_log").insert({
    actor_id: context.userId,
    action: `media_removal.${parsed.data.decision}`,
    target_table: "media_removal_requests",
    target_id: parsed.data.request_id,
    metadata: { media_id: parsed.data.media_id },
  });

  return NextResponse.json({ ok: true });
}
