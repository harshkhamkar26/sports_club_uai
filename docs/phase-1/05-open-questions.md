# Phase 1.5 — Open Questions & Asset Checklist for Club Sign-Off

Before starting **Phase 2 (Design System & Homepage)** and **Phase 4 (Database & Auth)**, please confirm the following so we never invent facts or guess governance rules:

## 1. Branding & Visual Assets
1. **Official wordmark / logo**: Do you have an official UAI Sports Club SVG/PNG logo yet, or should Phase 2 proceed with the provisional typographic wordmark (`UAI SPORTS CLUB`)?
2. **Provisional Palette Approval**: Are you comfortable moving forward with `Night (#0B0D12)`, `Chalk (#F3EFE6)`, `Flare (#FF4A1C)`, `Brass (#B8975A)`, and `Slate (#5C6270)` as design tokens until official university brand colors are confirmed?
3. **Typography**: Confirm `Big Shoulders Display` (headlines/scores), `Source Serif 4` (editorial stories), and `Instrument Sans` (UI) via `next/font/google`.

## 2. Verified Facts Needed (Placeholders Used Until Confirmed)
4. **Club Founding & University Context**: What is the exact founding year of the UAI Sports Club, and are there official University links (e.g., main university URL, sports department/office title) for the footer and `/club` page?
5. **Leadership & Patron Details**:
   - We have the verified names and years for **Dhatri Maheswari (2022)**, **Yash Patil (2023)**, **Khushi Yadav (2024)**, **Harsh Khamkar (2025)**, **Rishabh Singh (Current)**, and **Club Patron: Payal Singha**.
   - Should **Payal Singha** remain strictly pronoun-neutral on the live site for now, or do you want to confirm pronouns and title/role description?
   - Do you have verified portraits, introductions, contributions, or tenure achievements for any of these leaders yet, or should they render with dignified editable placeholders in Phase 2–3?

## 3. UAI Sports Olympics & Governance Rules
6. **Houses / Teams**: What are the official team/house names (and colors, if any) for the UAI Sports Olympics?
7. **Medal Tally & Tie-Break Rule**: What is the club's preferred default ranking rule on `/olympics`?
   - Option A: **Gold → Silver → Bronze** (Olympic standard), tie-broken by total points.
   - Option B: **Total Points** (e.g., Gold = 5, Silver = 3, Bronze = 1), tie-broken by Gold count → Silver count.
   *(Whichever default you pick will be stored in `olympic_editions.tie_break_rule` and editable per edition.)*

## 4. Auth, Domain & Sample Data Policy
8. **Allowed University Email Domain(s)**: What exact domain(s) should `/signup` accept for Universal AI University students (e.g. `@universalai.in`, `@uai.edu.in`)?
9. **Mentorship Spam Cap**: Is a default limit of **3 open (`pending`) mentorship requests per student** appropriate (configurable in `/admin/settings`)?
10. **Sample Data Seed**: Should we seed clearly badged `Sample` records during Phases 2–5 (events, trophies, one sample Olympics edition, sample articles) so you can test every filter, countdown, and scoreboard immediately before purging them with one command?
11. **Git Identity & Infrastructure**: Please confirm the `user.name` and `user.email` you want associated with future commits (your global git config currently shows placeholders), and whether you already have a Supabase project + Vercel team ready for Phase 4/6.
