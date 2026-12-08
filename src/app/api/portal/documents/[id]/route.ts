import { NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { decision } = await requireApiAccess();
  if (!decision.ok) {
    return NextResponse.json(
      { error: decision.reason ?? "Unauthorized" },
      { status: decision.status },
    );
  }

  const { id } = await params;
  const admin = createSupabaseAdminClient();
  const { data: doc, error } = await admin
    .from("documents")
    .select("id, title, storage_path, is_sample")
    .eq("id", id)
    .maybeSingle();

  if (error || !doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const typedDoc = doc as {
    id: string;
    title: string;
    storage_path: string;
    is_sample: boolean;
  };

  // Generate 5-minute expiring signed URL for private member-documents bucket.
  const { data: signed, error: signErr } = await admin.storage
    .from("member-documents")
    .createSignedUrl(typedDoc.storage_path, 300);

  if (signErr || !signed) {
    return NextResponse.json(
      {
        error:
          signErr?.message ??
          "Document file not uploaded to private storage yet.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    url: signed.signedUrl,
    expiresInSeconds: 300,
    title: typedDoc.title,
  });
}
