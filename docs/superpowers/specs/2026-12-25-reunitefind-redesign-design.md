# ReuniteFind redesign — design

Date: 2026-12-25. Status: approved by owner in chat.

## Why

ReuniteFind exists so a family can get a missing-person report out fast, and so any stranger who
sees that person can reach the family right away. Every screen is judged by those two jobs.

## Audience

- **Families reporting.** Frightened, usually on a phone, often not technical. Need few steps,
  clear words, nothing ambiguous, draft never lost.
- **Public / volunteers looking.** Scan faces fast, see where and how long ago the person was last
  seen, act in one tap (call, WhatsApp, share, print, report a sighting).
- **Admins.** Change case status (existing `admin` role).

## Goals

1. Case page built for action: large photo, "Missing for N days" banner, last seen place/date/
   clothing, big buttons: Call family, WhatsApp, Share, Print poster, "I saw this person".
2. Printable A4 poster (print stylesheet on the case page) with photo, name, details, contact.
3. Sighting form: anyone (no login) can send "where, when, what they saw, my contact". Family and
   admins see sightings on their case page, newest first.
4. Browse: photo-first grid, "missing for …" chip, search at top, status filters.
5. New report: 3 steps (Photo, Who & last seen, Contact) with progress; only name required; draft
   saved in the browser as you type.
6. Dashboard: only the signed-in user's own cases (admins: all), each with time missing and next
   actions (share, print, update).
7. Fix: phone dashboard header (light grey bar, unreadable white brand), "Demo Family" dark-on-dark,
   tap targets ≥ 44px, readable text sizes.
8. Demo cases get AI-generated portraits instead of initials, and are labelled "Sample case".
9. Emoji removed from the UI; line icons (lucide-react) used where an icon helps.

## Non-goals

- No change to auth, roles, or the existing report fields.
- No map, no notifications, no moderation queue for sightings (can come later).

## Anti-goals

- Playful or "kiddy" look. Calm, serious, trustworthy. The detective stays only as the landing
  mascot and on empty states.
- Red used for anything other than "missing" urgency; green for anything other than "found".
- Losing a family's half-typed report.

## Constraints

- Keep the dark violet background palette and the kid detective (owner loves both).
- Production DB is live (Supabase via `DATABASE_URL` on Vercel). Only additive changes: one new
  table `sightings`; nothing altered or dropped. Table is created idempotently by the app
  (`CREATE TABLE IF NOT EXISTS` + RLS enabled), same pattern as `scripts/ensure-rls.mjs`.
- Push to `main` auto-deploys to lpfinder-flame.vercel.app; deploy only with owner's OK.
- Verify in a real browser at 390 / 1366 / 1920 px with data loaded, console clean, then on live.

## Approaches considered

- **A. Restyle in place** — keep every component, swap colours/spacing. Cheap, but leaves the case
  page without actions and the form as one long page. Rejected: misses both core jobs.
- **B. Rebuild screens around the two jobs on the same stack (chosen).** Same Next.js app, same API,
  shared UI primitives (Button, Card, Field, StatusPill, TimeMissing), lucide icons, new sightings
  API + table. Biggest UX gain for the effort, no infra change.
- **C. New design system / component library (shadcn etc.)** — more setup and dependencies than the
  app's size justifies.

## Decided

- Approach B. Sighting form yes. Icons over emoji. Keep palette and detective.

## Left to the builder

- Exact layouts per breakpoint, icon choice, copy wording (plain, calm, second person).
- Sighting fields: `personId`, `seenAt` (date-time), `location`, `details`, `reporterName`,
  `reporterContact`, `createdAt`. Contact is shown only to the case owner and admins.
- Basic abuse guard for sightings: length limits and required location + details.
