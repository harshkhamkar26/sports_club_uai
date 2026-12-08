import React from "react";

export function SampleBadge({
  show = true,
  variant = "dark",
  label = "Sample",
}: {
  show?: boolean;
  variant?: "dark" | "light" | "flare";
  label?: string;
}) {
  if (!show) return null;

  const styles =
    variant === "flare"
      ? "bg-flare text-night border-flare"
      : variant === "light"
        ? "bg-chalk/10 text-chalk border-chalk/30"
        : "bg-night text-chalk border-night";

  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${styles}`}
    >
      {label}
    </span>
  );
}

export function PlaceholderNotice({
  fieldLabel,
  dark = false,
}: {
  fieldLabel: string;
  dark?: boolean;
}) {
  return (
    <span
      className={`inline-block border border-dashed px-2.5 py-1 text-xs italic ${
        dark
          ? "border-chalk/25 text-chalk/70"
          : "border-night/25 text-slate"
      }`}
    >
      Editable placeholder — {fieldLabel} awaiting club verification
    </span>
  );
}
