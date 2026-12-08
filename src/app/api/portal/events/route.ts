import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const rsvpSchema = z.object({
  event_id: z.string().uuid(),
  status: z.enum(["registered", "withdrawn"]),
});

export async function POST(request: Request) {
  const { context, decision } = await requireApiAccess();
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = rsvpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event RSVP payload" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("event_participants").upsert(
    {
      event_id: parsed.data.event_id,
      profile_id: context.userId,
      status: parsed.data.status,
    },
    { onConflict: "event_id,profile_id" },
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, status: parsed.data.status });
}
