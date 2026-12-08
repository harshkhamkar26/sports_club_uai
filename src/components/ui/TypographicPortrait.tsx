import React from "react";

function getInitials(name: string): string {
  const words = name
    .replace(/—.*$/, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "UA";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[words.length - 1]![0]!).toUpperCase();
}

export function TypographicPortrait({
  name,
  subtitle,
  imageUrl,
  focalX = 50,
  focalY = 50,
  tone = "night",
  aspect = "aspect-[4/5]",
}: {
  name: string;
  subtitle: string;
  imageUrl?: string | null;
  focalX?: number;
  focalY?: number;
  tone?: "night" | "chalk" | "brass";
  aspect?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden bg-night ${aspect}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={name}
          className="h-full w-full object-cover"
          style={{ objectPosition: `${focalX}% ${focalY}%` }}
        />
      </div>
    );
  }

  const bgClass =
    tone === "chalk"
      ? "bg-chalk-paper text-night border border-night/15"
      : tone === "brass"
        ? "bg-night text-chalk border border-brass/50"
        : "bg-night text-chalk border border-chalk/15";

  const accentColor = tone === "chalk" ? "bg-flare" : "bg-flare";
  const subColor = tone === "chalk" ? "text-slate" : "text-brass";

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${bgClass} ${aspect}`}
      role="img"
      aria-label={`Typographic portrait placeholder for ${name}`}
    >
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em]">
        <span className={subColor}>{subtitle}</span>
        <span className="opacity-50">NO PHOTO</span>
      </div>

      <div className="my-auto">
        <div className="font-display text-6xl font-extrabold leading-none tracking-tight sm:text-7xl">
          {getInitials(name)}
        </div>
        <div className={`mt-3 h-[3px] w-14 ${accentColor}`} aria-hidden="true" />
      </div>

      <div className="border-t border-current/15 pt-3 text-xs font-medium uppercase tracking-[0.1em] opacity-80">
        {name}
      </div>
    </div>
  );
}
