import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OlympicsEditionView } from "@/components/olympics/EditionView";
import { getPublicClubDataset } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const { year } = await params;
  return {
    title: `UAI Sports Olympics ${year}`,
    description: `Archive, schedule, computed medal tally, and results for the ${year} UAI Sports Olympics.`,
  };
}

export default async function OlympicsEditionPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;
  const yearNum = Number(year);
  const data = await getPublicClubDataset();

  const edition = data.editions.find((e) => e.year === yearNum);
  if (!edition) {
    notFound();
  }

  return (
    <OlympicsEditionView
      edition={edition}
      allEditions={data.editions}
      teams={data.teams.filter((t) => t.edition_id === edition.id)}
      fixtures={data.events.filter((e) => e.olympic_edition_id === edition.id)}
      results={data.results.filter((r) => r.edition_id === edition.id)}
      gallery={data.media.filter((m) => m.olympic_edition_id === edition.id)}
    />
  );
}
