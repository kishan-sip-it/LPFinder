import { db } from "@/db";
import { lostPersons, sightings, users } from "@/db/schema";
import { DEMO_EMAIL } from "@/lib/demo";
import { hit, tooMany, visitorKey } from "@/lib/rate-limit";
import { ensureSightingsTable } from "@/lib/sightings-table";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const LIMITS = { seenAt: 40, location: 240, details: 2000, reporterName: 160, reporterContact: 255 };
const LABELS: Record<keyof typeof LIMITS, string> = {
  seenAt: "time",
  location: "place",
  details: "description",
  reporterName: "name",
  reporterContact: "contact",
};

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max + 1);
}

// Anyone (no login) can tell a family they saw their person.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const personId = Number(id);
    if (!Number.isInteger(personId)) {
      return Response.json({ error: "Invalid report id." }, { status: 400 });
    }

    const limited = await hit(`sighting:${visitorKey(req)}`, 10, 60 * 60);
    if (!limited.ok) return tooMany("Many sightings were sent from this connection.", limited.retryAfter);

    const body = await req.json().catch(() => ({}));
    const data = {
      seenAt: clean(body.seenAt, LIMITS.seenAt),
      location: clean(body.location, LIMITS.location),
      details: clean(body.details, LIMITS.details),
      reporterName: clean(body.reporterName, LIMITS.reporterName),
      reporterContact: clean(body.reporterContact, LIMITS.reporterContact),
    };

    if (data.location.length < 3) {
      return Response.json({ error: "Tell us where you saw them." }, { status: 400 });
    }
    if (data.details.length < 5) {
      return Response.json({ error: "Tell us a little about what you saw." }, { status: 400 });
    }
    for (const [key, max] of Object.entries(LIMITS)) {
      if (data[key as keyof typeof data].length > max) {
        const label = LABELS[key as keyof typeof LIMITS];
        return Response.json({ error: `The ${label} is too long (${max} characters at most).` }, { status: 400 });
      }
    }

    const [person] = await db
      .select({ id: lostPersons.id, status: lostPersons.status, ownerEmail: users.email })
      .from(lostPersons)
      .leftJoin(users, eq(users.id, lostPersons.userId))
      .where(eq(lostPersons.id, personId))
      .limit(1);
    if (!person) {
      return Response.json({ error: "Report not found." }, { status: 404 });
    }
    // Sample cases belong to the public demo account; a real sighting there would reach no family.
    if (person.ownerEmail === DEMO_EMAIL) {
      return Response.json({ error: "This is a sample case, so sightings can't be sent for it." }, { status: 403 });
    }

    if (person.status === "found") {
      return Response.json({ error: "This person has been found, so the case no longer takes sightings." }, { status: 409 });
    }
    const perCase = await hit(`sighting-case:${personId}`, 30, 60 * 60);
    if (!perCase.ok) {
      return tooMany("This case got many sightings in the last hour. If it is urgent, call the family directly.", perCase.retryAfter);
    }

    await ensureSightingsTable();
    await db.insert(sightings).values({
      personId,
      seenAt: data.seenAt || null,
      location: data.location,
      details: data.details,
      reporterName: data.reporterName || null,
      reporterContact: data.reporterContact || null,
    });

    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("SIGHTING CREATE ERROR:", error);
    return Response.json({ error: "Could not send your sighting. Please try again." }, { status: 500 });
  }
}
