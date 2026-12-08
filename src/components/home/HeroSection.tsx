"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative flex min-h-[82vh] flex-col justify-between overflow-hidden bg-night text-chalk">
      {/* Disciplined Architectural Track Grid (no gradients, no stock people) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(243,239,230,0.08) 1px, transparent 1px)",
          backgroundSize: "120px 100%",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-chalk/15 pb-5">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">
            Universal AI University · Digital Headquarters
          </span>
          <span className="text-xs uppercase tracking-[0.16em] text-chalk/70">
            Concept: The Baton · Est. Cohort Record 2022–Present
          </span>
        </div>

        <div className="my-auto grid grid-cols-1 gap-8 py-10 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <h1 className="font-display text-6xl font-extrabold uppercase leading-[0.9] tracking-tight text-chalk sm:text-8xl lg:text-[6.75rem]">
              More than a club.
              <br />
              <span className="text-flare">A legacy in motion.</span>
            </h1>
          </motion.div>

          <motion.div
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4"
          >
            <p className="font-editorial text-lg leading-relaxed text-chalk/85">
              “We don’t just play the game. We build the legacy.”
            </p>
            <p className="mt-3 text-sm leading-relaxed text-chalk/70">
              The official institutional record of Universal AI University
              sporting honours, leadership tenures, the UAI Sports Olympics, and
              our alumni cohort.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/legacy"
                className="inline-flex items-center gap-2 bg-flare px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-night transition-colors hover:bg-chalk"
              >
                Follow The Baton
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/olympics"
                className="inline-flex items-center gap-2 border border-chalk/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-chalk transition-colors hover:border-brass hover:text-brass"
              >
                UAI Sports Olympics
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Track Lane Line Anchoring Hero to Page Story */}
        <div className="relative pt-4">
          <motion.div
            initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left center" }}
            className="h-[4px] w-full bg-flare"
          />
          <div className="mt-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-chalk/60">
            <span>Lane 01 · Continuity</span>
            <span>Scroll to read the club chronicle</span>
          </div>
        </div>
      </div>
    </section>
  );
}
