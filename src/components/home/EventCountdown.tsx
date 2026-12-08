"use client";

import { useEffect, useState } from "react";

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calculateRemaining(targetIso: string): TimeParts {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export function EventCountdown({ targetIso }: { targetIso: string }) {
  const [remaining, setRemaining] = useState<TimeParts>(() =>
    calculateRemaining(targetIso),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(calculateRemaining(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  if (remaining.expired) {
    return (
      <div className="inline-flex items-center gap-2 border border-flare bg-flare/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-flare">
        Event Underway / Completed
      </div>
    );
  }

  const cells = [
    { label: "Days", value: String(remaining.days).padStart(2, "0") },
    { label: "Hours", value: String(remaining.hours).padStart(2, "0") },
    { label: "Min", value: String(remaining.minutes).padStart(2, "0") },
    { label: "Sec", value: String(remaining.seconds).padStart(2, "0") },
  ];

  return (
    <div
      className="grid grid-cols-4 gap-2 sm:gap-3"
      aria-label="Confirmed event countdown"
    >
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="border border-night/20 bg-chalk-paper px-3 py-3 text-center sm:px-5 sm:py-4"
        >
          <div className="font-display text-4xl font-extrabold leading-none tabular-nums text-night sm:text-5xl">
            {cell.value}
          </div>
          <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate">
            {cell.label}
          </div>
        </div>
      ))}
    </div>
  );
}
