# Universal AI University (UAI) Sports Club — Official Digital Headquarters

> **"We don’t just play the game. We build the legacy."**

Official web platform for the Universal AI University Sports Club: public heritage and storytelling site, Member Portal, Alumni Connect, UAI Sports Olympics hub, and role-based Admin system.

## Core Principles

1. **Zero invented facts**: Missing names, dates, results, quotes, biographies, or history remain explicit editable placeholders until verified by the club.
2. **Traceable sample data**: Any demonstration record carries `is_sample = true`, displays a visible **Sample** label in the UI, and can be purged with a single command.
3. **Real functionality only**: Every form, filter, countdown, scoreboard, and admin action persists to and computes from PostgreSQL (Supabase).
4. **No stock or AI photos of people**: Missing portraits or event photos use designed typographic placeholders.
5. **No invented official branding**: Provisional text wordmark and provisional design tokens (`Night`, `Chalk`, `Flare`, `Brass`, `Slate`) are used until official assets arrive.
6. **Distinct UAI Sports Olympics identity**: Independent from International Olympic Committee marks and the Olympic rings.
7. **Concept — "The Baton"**: A continuous running-track lane line threads through the site—drawing timelines, dividing chapters, and linking each president to the next.

## Delivery Phases

- **Phase 1 (Current)**: Research findings, sitemap, user journeys, data model, and open questions — [`docs/phase-1/`](./docs/phase-1/01-research-findings.md)
- **Phase 2**: Design system and homepage with desktop & mobile navigation
- **Phase 3**: Public pages (`/club`, `/legacy`, `/achievements`, `/olympics`, `/moments`, `/alumni`, `/news`, `/search`)
- **Phase 4**: Database migrations, RLS policies, authentication, and RBAC
- **Phase 5**: Member Portal, Alumni Connect, and Admin system
- **Phase 6**: Automated testing, WCAG 2.2 AA audit, Core Web Vitals optimization, and Vercel deployment

## Phase 1 Documentation

- [01 — Benchmark Research Findings](./docs/phase-1/01-research-findings.md)
- [02 — Sitemap, Routes & Page Blueprint](./docs/phase-1/02-sitemap-and-routes.md)
- [03 — User Journeys & Workflows](./docs/phase-1/03-user-journeys.md)
- [04 — PostgreSQL Data Model, RLS & Security](./docs/phase-1/04-data-model.md)
- [05 — Open Questions for Sign-Off](./docs/phase-1/05-open-questions.md)

## Target Stack

- **Framework**: Next.js (App Router), TypeScript (`strict: true`), Tailwind CSS
- **Backend & Data**: Supabase (PostgreSQL, Auth, Row-Level Security, Storage)
- **Motion & Icons**: Motion (Framer Motion), GSAP (scroll timelines), Lucide Icons
- **Validation**: Zod (shared client + server schemas)
- **Hosting**: Vercel
