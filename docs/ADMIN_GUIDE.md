# UAI Sports Club — Plain-Language Admin Guide

Welcome to the Universal AI University (UAI) Sports Club website administration system. Every change you make updates the live database immediately—no developer is needed.

---

## 1. Roles & What Each Person Can Do

| Role | Who holds it | What you can manage |
| :--- | :--- | :--- |
| **Super Admin** | Technical steward / Faculty advisor | Everything, including assigning roles, **Passing the Baton**, site settings, and purging Sample data |
| **Club Administrator** | Core operations committee | Approve members; manage events, achievements, UAI Sports Olympics, documents, and content |
| **President** | Current elected student president | Approve members; publish announcements; edit events and leadership entries |
| **Alumni Manager** | Alumni coordinator | Invite alumni by personal email; curate which consented alumni appear on public `/alumni` |
| **Content Editor** | Media & editorial lead | Write/schedule/publish news articles, upload Moments photos/videos, handle photo removal requests |
| **Member** | Approved students | View Member Portal, Alumni Directory, Documents, and send Mentorship Requests |
| **Alumni** | Invited graduates | Manage own profile & field visibility, post advice, accept/decline Mentorship Requests |

---

## 2. First-Time Setup Checklist

1. **Apply Database Migrations**: Run `supabase/migrations/0001_initial_schema.sql` and `0002_rls_policies.sql` in your Supabase SQL Editor.
2. **Add Environment Variables**: Copy `.env.example` to `.env.local` (and add the same keys in Vercel Project Settings → Environment Variables).
3. **Create Your First Super Admin**:
   ```bash
   BOOTSTRAP_ADMIN_EMAIL="you@universalai.in" BOOTSTRAP_ADMIN_PASSWORD="your-strong-password" npm run db:create-super-admin
   ```
4. *(Optional)* **Load Sample Data** to preview layouts:
   ```bash
   npm run db:seed
   ```
5. **Remove All Sample Data With One Command** once real club data is ready:
   - Run `npm run db:purge-sample` in the terminal, **or** click **"Purge All Sample Data"** inside `/admin/settings`.

---

## 3. Common Daily Tasks

### Approving New Student Members
1. Open `/admin` → **Members**.
2. Check the student's **Full Name**, **University Email**, and **Student ID**.
3. Click **Approve** (grants Member Portal access) or **Reject** (enter a short reason so the student sees why on `/status`).
4. *Note:* The "club role" a student types during signup is informational only—it never grants admin access.

### Publishing News & Pinning a Homepage Announcement
1. Open `/admin` → **Content**.
2. Write your article, choose category (`announcement`, `match_report`, `feature`, etc.), set status to `published` (or `scheduled` with a future date/time).
3. Check **Pin as Latest Announcement** to show it in the live strip near the top of the homepage.

### Running UAI Sports Olympics & Updating the Medal Tally
1. Open `/admin` → **Olympics**.
2. Select the active edition, verify the **Ranking & Tie-Break Rule**, and add fixtures/houses if needed.
3. Under **Enter Result**, pick the Event, House/Team, Athlete/Squad, Placement, and Medal (`gold`, `silver`, `bronze`).
4. As soon as you click **Save Result**, the Medal Tally and Leaderboard on `/olympics` recalculate automatically. Never type medal totals manually.

### Inviting & Curating Alumni
1. Open `/admin` → **Alumni**.
2. Enter the alumnus's name and personal email to generate a single-use invite link (`/alumni-invite/...`).
3. Once they accept and complete their profile, they control which fields members see and whether they consent to appear publicly. You can only toggle **Curate for Public Spotlight** after they have given consent.

### Passing the Baton (Annual Presidential Handover)
1. Ensure the incoming President already has an approved member account.
2. As **Super Admin**, open `/admin` → **Roles & Baton**.
3. Use the **Pass the Baton** panel: it archives the outgoing President's tenure, creates the new Current President entry, transfers the `president` role, and logs the transition permanently in the Audit Log.
