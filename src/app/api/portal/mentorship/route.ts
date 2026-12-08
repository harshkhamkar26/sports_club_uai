import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  mentorshipRequestSchema,
  mentorshipResponseSchema,
} from "@/lib/validation/schemas";

export async function GET() {
  const { context, decision } = await requireApiAccess();
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: rows, error } = await supabase
    .from("mentorship_requests")
    .select("*")
    .or(`requester_id.eq.${context.userId},alumnus_id.eq.${context.userId}`)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const requests = rows ?? [];

  // Only reveal alumnus contact details for requests with status === 'accepted'.
  const acceptedAlumnusIds = Array.from(
    new Set(
      requests
        .filter((r) => r.status === "accepted")
        .map((r) => String(r.alumnus_id)),
    ),
  );

  const contactMap = new Map<
    string,
    { contact_email: string | null; linkedin_url: string | null }
  >();
  if (acceptedAlumnusIds.length > 0) {
    const { data: alumniRows } = await admin
      .from("alumni_profiles")
      .select("id, contact_email, linkedin_url")
      .in("id", acceptedAlumnusIds);
    for (const a of alumniRows ?? []) {
      contactMap.set(String(a.id), {
        contact_email: (a.contact_email as string | null) ?? null,
        linkedin_url: (a.linkedin_url as string | null) ?? null,
      });
    }
  }

  const hydrated = requests.map((req) => {
    const contact =
      req.status === "accepted" ? contactMap.get(String(req.alumnus_id)) : null;
    return {
      ...req,
      unlocked_contact_email: contact?.contact_email ?? null,
      unlocked_linkedin_url: contact?.linkedin_url ?? null,
    };
  });

  return NextResponse.json({ requests: hydrated });
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`mentorship:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many mentorship requests. Please try again later." },
      { status: 429 },
    );
  }

  const { context, decision } = await requireApiAccess();
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = mentorshipRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid mentorship request" },
      { status: 400 },
    );
  }

  if (parsed.data.alumnus_id === context.userId) {
    return NextResponse.json(
      { error: "You cannot send a mentorship request to yourself." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();

  const [{ data: settings }, { count: openCount }] = await Promise.all([
    supabase
      .from("site_settings")
      .select("max_open_mentorship_requests")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("mentorship_requests")
      .select("id", { count: "exact", head: true })
      .eq("requester_id", context.userId)
      .eq("status", "pending"),
  ]);

  const maxOpen =
    (settings as { max_open_mentorship_requests?: number } | null)
      ?.max_open_mentorship_requests ?? 3;

  if ((openCount ?? 0) >= maxOpen) {
    return NextResponse.json(
      {
        error: `Open mentorship request limit (${maxOpen}) reached. Wait for a response before sending another.`,
      },
      { status: 429 },
    );
  }

  const { data: created, error } = await supabase
    .from("mentorship_requests")
    .insert({
      requester_id: context.userId,
      alumnus_id: parsed.data.alumnus_id,
      goal: parsed.data.goal,
      message: parsed.data.message,
      status: "pending",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, request: created });
}

export async function PATCH(request: Request) {
  const { context, decision } = await requireApiAccess();
  if (!decision.ok || !context.userId) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = mentorshipResponseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid response payload" },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: updated, error } = await supabase
    .from("mentorship_requests")
    .update({
      status: parsed.data.decision,
      response_note: parsed.data.response_note || null,
      responded_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.request_id)
    .eq("alumnus_id", context.userId)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message ?? "Request not found or not assigned to you" },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, request: updated });
}
