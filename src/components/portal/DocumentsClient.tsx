"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import type { DocumentRecord } from "@/types/database";

export function DocumentsClient({
  documents,
}: {
  documents: DocumentRecord[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function openSignedDocument(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/portal/documents/${id}`);
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Unable to generate expiring download link.");
        return;
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch {
      setError("Network error requesting signed document link.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {error ? (
        <p className="mb-4 border border-flare bg-flare/10 p-3 text-xs text-flare-ink">
          {error}
        </p>
      ) : null}

      {documents.length === 0 ? (
        <div className="border border-dashed border-night/25 bg-chalk-paper p-8 text-sm text-slate">
          No member documents uploaded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between gap-4 border border-night/15 bg-chalk-paper p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-brass">
                    {doc.category}
                  </span>
                  <SampleBadge show={doc.is_sample} />
                </div>
                <h2 className="mt-1 font-display text-2xl font-extrabold uppercase text-night">
                  {doc.title}
                </h2>
                {doc.description ? (
                  <p className="mt-1 text-xs text-slate">{doc.description}</p>
                ) : null}
              </div>

              <button
                type="button"
                disabled={busyId === doc.id}
                onClick={() => openSignedDocument(doc.id)}
                className="inline-flex shrink-0 items-center gap-2 bg-night px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-chalk hover:bg-flare hover:text-night"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {busyId === doc.id ? "Signing..." : "Get 5-Min Link"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
