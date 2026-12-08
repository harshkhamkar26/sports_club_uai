import type { MetadataRoute } from "next";
import { getPublicClubDataset } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sports-club-uai.vercel.app";

  const staticRoutes = [
    "",
    "/club",
    "/legacy",
    "/achievements",
    "/olympics",
    "/moments",
    "/alumni",
    "/news",
    "/search",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const data = await getPublicClubDataset();

  const editionRoutes = data.editions.map((ed) => ({
    url: `${siteUrl}/olympics/${ed.year}`,
    lastModified: new Date(),
  }));

  const articleRoutes = data.articles.map((art) => ({
    url: `${siteUrl}/news/${art.slug}`,
    lastModified: art.published_at ? new Date(art.published_at) : new Date(),
  }));

  return [...staticRoutes, ...editionRoutes, ...articleRoutes];
}
