# Phase 1.2 — Sitemap, Routes & Page Blueprint

## 1. Navigation Architecture

### Desktop Header
- **Left**: Provisional text wordmark (`UAI SPORTS CLUB`) linking to `/`
- **Center**: 7 primary links — `Club`, `Legacy`, `Achievements`, `Olympics`, `Moments`, `Alumni`, `News`
- **Right**: `Search` trigger (links to `/search` or opens command search) + `Member Login` (or `Portal` / user menu when authenticated)
- **Visual anchor**: A crisp hairline track border beneath the header in `#FF4A1C` (`Flare`) or subtle rule that connects into page lane-line chapters.

### Mobile Navigation (< 768px)
- Wordmark + `Search` icon + `Menu` toggle (44px+ touch target)
- Full-screen menu overlay with large display links (`Big Shoulders Display`), keyboard focus trap, `Escape` to close, current route indicator, and `Member Login` / `Portal` action at the base.

---

## 2. Complete Route Map

### A. Public Routes (Indexed by Search Engines)
| Route | Purpose | Theme Cadence |
| :--- | :--- | :--- |
| `/` | Editorial home narrative (9 ordered chapters) | Alternating `Night` (`#0B0D12`) & `Chalk` (`#F3EFE6`) |
| `/club` | Origin, vision, values, traditions, university relationship, evolution timeline | `Chalk` primary with `Night` timeline chapter |
| `/legacy` | Leadership Baton: Presidents (2022–Current), Club Patron (`Payal Singha`), Hall of Fame | `Chalk` editorial + `Night` Hall of Fame |
| `/achievements` | URL-filterable Trophy Room, Wall of Champions, computed records & statistics, trophy detail drawer/modal or `/achievements/[id]` | `Night` trophy room + `Chalk` Wall of Champions |
| `/olympics` | Flagship UAI Sports Olympics landing page (redirects or renders latest/active edition with edition switcher) | `Night` event-site identity |
| `/olympics/[year]` | Edition archive: opening ceremony, schedule, sports, teams/houses, results, computed medal tally & leaderboard, configurable tie-break statement, individual awards, gallery, next edition | `Night` event-site identity |
| `/moments` | Masonry photo gallery + video gallery with year & category filters, Memory of the Month, full-screen viewer, photo removal request | `Chalk` gallery + `Night` full-screen viewer |
| `/alumni` | Public spotlight stories (only profiles with explicit public consent) | `Chalk` editorial |
| `/news` | Lead story, category filters, editorial article index | `Chalk` editorial |
| `/news/[slug]` | Individual article page with OpenGraph / social sharing metadata | `Chalk` reading layout |
| `/search` | Grouped public search across people (public leadership/spotlights only), achievements, events, Olympic editions, and published articles | `Chalk` |

### B. Authentication & Gate Routes (`noindex, nofollow`)
| Route | Purpose |
| :--- | :--- |
| `/login` | Password sign-in, Remember Me, Forgot Password link, rate-limited |
| `/signup` | University email (domain-validated against `site_settings`), Student ID, academic year, department, self-described club role (informational only), password + confirmation |
| `/verify-email` | Post-signup email verification instructions and callback handler |
| `/status` | Gate page for `pending` or `rejected` accounts (only route accessible to unapproved users) |
| `/forgot-password` & `/reset-password` | Password recovery flow via Supabase Auth |
| `/alumni-invite/[token]` | Invitation acceptance & account setup for alumni invited by Alumni Manager |

### C. Member & Alumni Portal (`noindex, nofollow`, Auth + Approved Status Required)
| Route | Purpose |
| :--- | :--- |
| `/portal` | Member dashboard: profile summary, membership status, member announcements, upcoming events & participation |
| `/portal/directory` | Approved-member-only full Alumni Directory (searchable/filterable by year, sport, industry, company, mentorship availability) |
| `/portal/mentorship` | Send mentorship requests (subject to open-request cap), view sent/received status, view contact details *only* after acceptance |
| `/portal/documents` | Member-only documents served via short-lived Supabase signed URLs |
| `/portal/profile` | Member profile editor; for Alumni accounts, includes granular field-visibility toggles, public spotlight consent toggle, advice posts, and deletion/hide controls |

### D. Role-Based Admin System (`noindex, nofollow`, Role-Gated Server & RLS)
| Route | Allowed Roles | Purpose |
| :--- | :--- | :--- |
| `/admin` | Any admin/editor role | Role-filtered overview, pending approvals queue, recent audit log |
| `/admin/members` | `super_admin`, `club_admin`, `president` | Approve/reject pending signups, review student ID & department |
| `/admin/roles` | `super_admin` | Assign/revoke roles, execute **"Pass the Baton"** presidential transition |
| `/admin/leadership` | `super_admin`, `club_admin`, `president` | Edit leadership terms, biographies, contributions, Patron section |
| `/admin/events` | `super_admin`, `club_admin`, `president` | Create/edit events, confirm dates (controls homepage countdown), manage participants, publish announcements |
| `/admin/achievements` | `super_admin`, `club_admin` | Manage sports, trophies, champions, squads, and competition records |
| `/admin/olympics` | `super_admin`, `club_admin` | Manage editions, tie-break rules, houses/teams, schedules, and enter results (auto-recomputes tallies) |
| `/admin/content` | `super_admin`, `club_admin`, `content_editor` | News articles (draft, scheduled, published), gallery media (crop focal point, captions, Memory of the Month), removal requests |
| `/admin/alumni` | `super_admin`, `alumni_manager` | Invite alumni, curate public spotlights, moderate advice posts |
| `/admin/documents` | `super_admin`, `club_admin` | Upload and manage private member documents |
| `/admin/settings` | `super_admin` | Allowed email domains, mentorship request limits, site metadata, one-command Sample Data purge |
| `/admin/audit` | `super_admin`, `club_admin` | Immutable audit log viewer |

---

## 3. Home Page (`/`) Ordered Narrative

1. **Full-Screen Hero** (`Night`): Wordmark context, headline *"More than a club. A legacy in motion."*, primary anchor/action, subtle hero entrance motion, priority-loaded hero media or typographic composition.
2. **Latest Announcement Strip**: Compact high-contrast bar (`Flare` live marker) showing the newest published announcement. *Hides cleanly if none exists.*
3. **Next Event with Countdown**: Confirmed upcoming club event with live `dd : hh : mm : ss` countdown in `Big Shoulders Display`. *Renders countdown ONLY when `confirmed_date` is set; hides or shows dignified empty state if no confirmed event exists.*
4. **Olympics Feature Chapter** (`Night`): Active or latest UAI Sports Olympics edition summary, live/final computed top-3 house medal summary, and CTA into `/olympics`.
5. **Featured Achievements** (`Chalk` / `Brass` accents): Highlighted trophies and computed club totals pulled from verified `achievements` rows.
6. **Leadership Baton** (`Chalk` + `#FF4A1C` lane line): Current President (`Rishabh Singh`), Club Patron (`Payal Singha` — pronoun-neutral unless confirmed), and interactive link into the full `/legacy` timeline.
7. **Memories Mosaic**: Curated featured `Moments` frames with focal-point crops and event/year captions.
8. **Alumni Spotlight**: Publicly consented alumni spotlight feature(s) linking to `/alumni`.
9. **Footer** (`Night`): Club navigation, Universal AI University links, search, member portal entry, and copyright/institutional colophon.

---

## 4. SEO & Indexing Rules

- Public routes emit dynamic `title`, `description`, OpenGraph/Twitter social images, `sitemap.xml`, and JSON-LD structured data (`SportsOrganization`, `NewsArticle`, `SportsEvent`).
- `/portal/*`, `/admin/*`, `/status`, `/login`, `/signup`, `/verify-email`, `/alumni-invite/*` return `X-Robots-Tag: noindex, nofollow` and are disallowed in `robots.txt`.
