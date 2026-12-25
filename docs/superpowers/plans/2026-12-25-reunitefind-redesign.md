# ReuniteFind Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild ReuniteFind's screens around its two jobs (family reports fast; stranger reaches family fast), add public sightings, replace emoji with line icons.

**Architecture:** Same Next.js 16 app and API. New shared UI primitives in `src/components/ui/`, pure helpers in `src/lib/`, one new additive table `sightings` created idempotently by the app. Screens rebuilt one by one on the primitives.

**Tech Stack:** Next.js 16.2.6, React 19, Tailwind 4, Drizzle + pg, lucide-react (new), node:test for pure helpers.

**Spec:** `docs/superpowers/specs/2026-12-25-reunitefind-redesign-design.md`

## Global Constraints

- Keep the dark violet background palette and the kid detective.
- Only additive DB change: table `sightings`. Never alter/drop existing tables.
- No emoji in UI; lucide-react icons where an icon helps. Remove `Emoji.jsx` when unused.
- Red only for "missing", green only for "found", amber for "investigating".
- Tap targets ≥ 44px; body text ≥ 15px on phone.
- Copy: plain, calm, second person. No jargon.
- Verify at 390 / 1366 / 1920 px with data loaded; console clean; then live.
- Never mention Claude/Anthropic in commits or files.

## Review Focus

- Person with no photo → calm placeholder (icon + initials), never broken image.
- `lastSeenDate` empty or invalid → no "Missing for" banner text like "NaN days"; show "Date not given".
- Phone/email missing → hide that button, never a dead `tel:` link.
- Sighting submitted twice fast → button disabled while sending; second click ignored.
- Report draft: browser refresh mid-form → fields restored; draft cleared after successful save.

---

### Task 1: Local DB + helpers + icons

**Files:**
- Create: `src/lib/time.js`, `src/lib/time.test.mjs`, `src/lib/contact.js`, `src/lib/contact.test.mjs`
- Modify: `package.json` (add `lucide-react`, script `"test": "node --test src/lib/"`)

**Interfaces — Produces:**
- `daysMissing(dateStr: string, now?: Date): number | null` — whole days since date; null if empty/invalid/future.
- `missingLabel(dateStr, now?): string` — `"Missing since today"`, `"Missing for 1 day"`, `"Missing for N days"`, `"Missing for N months"` (≥ 60 days), `"Date not given"`.
- `telHref(phone): string | null` — strips spaces/brackets/dashes, keeps leading `+`; null if < 6 digits.
- `whatsappHref(phone, text): string | null` — `https://wa.me/<digits>?text=<encoded>`; null like above.

- [ ] Tests: `daysMissing("2026-12-20", new Date("2026-12-25T10:00"))===5`; `daysMissing("")===null`; `daysMissing("garbage")===null`; future → null; `missingLabel` for 0, 1, 5, 75 days and empty; `telHref("+91 98100 12345")==="tel:+919810012345"`; `telHref("12")===null`; `whatsappHref("+1 (512) 555-0198","Hi")==="https://wa.me/15125550198?text=Hi"`.
- [ ] Run `npm test` → FAIL; implement; → PASS.
- [ ] Local DB: docker `postgres:16` container `lpf-pg` on port 5499; `.env.local` with `DATABASE_URL=postgres://postgres:lpf@127.0.0.1:5499/lpf`; `npx drizzle-kit push`.
- [ ] Commit.

### Task 2: Sightings table + API

**Files:**
- Modify: `src/db/schema.ts` (add `sightings`)
- Create: `src/lib/sightings-table.ts`, `src/app/api/public/persons/[id]/sightings/route.ts`, `src/app/api/persons/[id]/sightings/route.ts`
- Modify: `scripts/ensure-rls.mjs` (add `sightings` to TABLES)

**Interfaces — Produces:**
- Table `sightings`: `id serial pk`, `person_id int not null references lost_persons(id) on delete cascade`, `seen_at varchar(40)`, `location varchar(240) not null`, `details text not null`, `reporter_name varchar(160)`, `reporter_contact varchar(255)`, `created_at timestamptz default now() not null`; index on `person_id`.
- `ensureSightingsTable(): Promise<void>` — runs `CREATE TABLE IF NOT EXISTS …`, `CREATE INDEX IF NOT EXISTS …`, `ALTER TABLE sightings ENABLE ROW LEVEL SECURITY`, once per process (cached promise).
- `POST /api/public/persons/:id/sightings` (no login) body `{seenAt, location, details, reporterName, reporterContact}` → 201 `{ok:true}`; 400 when location < 3 or details < 5 chars, or any field over limit (location 240, details 2000, name 160, contact 255); 404 unknown person.
- `GET /api/persons/:id/sightings` (login; owner or admin) → `{sightings:[…]}` newest first; 403 otherwise.

- [ ] With dev server on local DB: curl POST valid → 201; POST `{location:""}` → 400; POST to id 99999 → 404; GET as demo owner → list with the one sighting; GET logged out → 401.
- [ ] Commit.

### Task 3: UI primitives

**Files:** Create `src/components/ui/Button.jsx`, `Card.jsx`, `Field.jsx` (Input/Textarea/Select with visible labels, hint, error), `StatusPill.jsx` (replaces `StatusBadge` usages), `PersonPhoto.jsx` (photo or icon+initials placeholder), `MissingBanner.jsx` (uses `missingLabel`).

**Interfaces — Produces:** `<Button variant="primary|secondary|ghost|danger" size="md|lg" as="a"? href? icon={LucideIcon}>`, `<Card>`, `<Input label hint error …>`, `<Textarea …>`, `<Select options labels …>`, `<StatusPill status>`, `<PersonPhoto person size="sm|md|lg|xl">`, `<MissingBanner person>` (renders nothing when status is `found`; green "Found — reunited" instead).

- [ ] Verify via the screens in Tasks 4–8 (no isolated test harness in this app). Commit.

### Task 4: Shell, header, landing, login

**Files:** Modify `DashboardShell.jsx`, `LandingPage.jsx`, `HomeClient.jsx`.

- [ ] Phone header: dark translucent bar, readable brand, 44px menu button with lucide `Menu`. Sidebar user name readable. Nav icons: `LayoutDashboard`, `Search`, `FolderOpen`, `Plus`.
- [ ] Landing: keep detective + layout; swap emoji for icons; primary CTAs "Report a missing person" and "Help find someone".
- [ ] Login: icons instead of emoji; show-password toggle (`Eye`/`EyeOff`).
- [ ] Screenshot 390/1366/1920; commit.

### Task 5: Case pages (public + owner) with actions, poster, sightings

**Files:** Modify `PublicPersonDetail.jsx`, `PersonDetail.jsx`. Create `src/components/CaseActions.jsx`, `src/components/SightingForm.jsx`, `src/components/SightingsList.jsx`, poster print CSS in `globals.css`.

**Interfaces — Consumes:** Task 1 helpers, Task 2 APIs, Task 3 primitives.
- `<CaseActions person publicUrl>` — Call (`telHref`), WhatsApp (`whatsappHref` with text "Have you seen {name}? Last seen {location}. {publicUrl}"), Share (`navigator.share` else copy link + "Link copied"), Print poster (`window.print()`). Buttons hidden when their href is null.
- `<SightingForm personId onSent>` — fields: when (datetime-local, defaults now), where *, what you saw *, your name, phone or email. Disabled while sending; success state "Thank you. The family has been told." (no email sending; it's stored).
- `<SightingsList personId>` — owner/admin only.

- [ ] Public page `/browse/[id]`: photo, MissingBanner, details, CaseActions, SightingForm. Owner page adds Edit/Delete + SightingsList.
- [ ] Print: only poster content (big "MISSING", photo, name, age, last seen, clothing, contact, URL).
- [ ] Browser: submit sighting as logged-out user → success; log in as demo → sighting listed. Print emulation screenshot. Commit.

### Task 6: Browse + My reports + Dashboard

**Files:** Modify `PublicPersonsList.jsx`, `PersonsList.jsx`, `Overview.jsx`, `src/app/api/stats/route.ts` if needed so non-admins see only own counts.

- [ ] Browse: search on top, filter pills with counts, photo-first cards with StatusPill + missing chip + last seen; sample cases tagged "Sample case".
- [ ] Dashboard: own cases only (admin all), stat tiles with lucide icons, each case row shows time missing + quick Share/Print; empty state with detective + "Report a missing person".
- [ ] Commit.

### Task 7: New/Edit report as 3 steps with draft

**Files:** Modify `PersonForm.jsx`, `CameraCapture.jsx`, `PersonEdit.jsx`.

- [ ] Steps: 1 Photo, 2 Who & last seen, 3 Your contact. Progress bar "Step 2 of 3". Back/Next; only name required (inline error on Next from step 2 if empty). Draft in `localStorage` key `rf-draft-new` (new only), restored on load with "Draft restored · Clear", cleared on successful save.
- [ ] Browser: fill, refresh, restored; save → lands on case page. Commit.

### Task 8: Demo portraits + sample label + emoji removal + final verify

**Files:** Create `public/demo/*.webp` (5 AI portraits). Modify `src/app/api/seed/route.ts` (photoUrl → `/demo/<slug>.webp`; also update existing demo rows whose photoUrl starts with `data:image/svg`). Delete `src/components/Emoji.jsx`; remove `img.emoji` CSS.

- [ ] `grep` shows no emoji in `src/`. Lint no new errors, typecheck passes, `npm test` passes, `npm run build` passes.
- [ ] Full walk at 390/1366/1920 locally; ask owner; push; walk live.
