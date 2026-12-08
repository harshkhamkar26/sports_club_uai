import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { getPublicClubDataset } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicClubDataset();
  const article = data.articles.find((a) => a.slug === slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.published_at ?? undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicClubDataset();
  const article = data.articles.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const cover = article.cover_media_id
    ? data.media.find((m) => m.id === article.cover_media_id)
    : null;

  const paragraphs = article.body_mdx
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.published_at ?? undefined,
    publisher: {
      "@type": "Organization",
      name: "Universal AI University Sports Club",
    },
  };

  return (
    <article className="bg-chalk py-14 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-slate hover:text-night"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Newsroom
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span className="bg-night px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-chalk">
            {article.category.replace(/_/g, " ")}
          </span>
          <SampleBadge show={article.is_sample} />
          {article.published_at ? (
            <time
              dateTime={article.published_at}
              className="text-xs font-semibold uppercase tracking-[0.12em] text-slate"
            >
              {new Date(article.published_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          ) : null}
        </div>

        <h1 className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.95] text-night sm:text-6xl">
          {article.title}
        </h1>

        <p className="font-editorial mt-4 border-l-4 border-flare pl-4 text-lg text-night/85">
          {article.excerpt}
        </p>

        {cover ? (
          <figure className="mt-8 border border-night/15 bg-night text-chalk">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover.public_url || "/placeholders/moment-track.svg"}
              alt={cover.alt_text}
              className="aspect-[16/9] w-full object-cover"
              style={{ objectPosition: `${cover.focal_x}% ${cover.focal_y}%` }}
            />
            <figcaption className="px-4 py-2.5 text-xs text-chalk/80">
              {cover.caption_event} · {cover.caption_year}
            </figcaption>
          </figure>
        ) : null}

        <div className="font-editorial mt-8 space-y-5 text-lg leading-relaxed text-night/90">
          {paragraphs.map((para, i) => (
            <p key={i}>{para.replace(/\*\*/g, "").replace(/\*/g, "")}</p>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-night/15 pt-6 text-xs text-slate">
          <span>
            {article.author_name ? `By ${article.author_name}` : "UAI Sports Club Editorial"}
          </span>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
              `${process.env.NEXT_PUBLIC_SITE_URL || "https://sports-club-uai.vercel.app"}/news/${article.slug}`,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-night/25 px-3 py-1.5 font-bold uppercase tracking-[0.12em] text-night hover:border-flare hover:text-flare-ink"
          >
            Share on LinkedIn ↗
          </a>
        </div>
      </div>
    </article>
  );
}
