"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function BatonLaneHorizontal({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <motion.div
        initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "left center" }}
        className="h-[3px] w-full bg-flare"
      />
      {label ? (
        <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-flare-ink">
          {label}
        </div>
      ) : null}
    </div>
  );
}

export function BatonTimelineSpine({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !containerRef.current || !lineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            end: "bottom 75%",
            scrub: 0.4,
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div ref={containerRef} className="relative pl-8 sm:pl-12">
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-2.5 top-0 w-[2px] bg-night/15 sm:left-4"
      />
      <div
        ref={lineRef}
        aria-hidden="true"
        style={{ transformOrigin: "top center" }}
        className="absolute bottom-0 left-2.5 top-0 w-[3px] bg-flare sm:left-4"
      />
      {children}
    </div>
  );
}
