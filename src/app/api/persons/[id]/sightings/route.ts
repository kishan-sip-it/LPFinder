import { db } from "@/db";
import { lostPersons, sightings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { ensureSightingsTable } from "@/lib/sightings-table";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

// Sightings for one case: only the family who filed it, and admins.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await params;
    const personId = Number(id);
    if (!Number.isInteger(personId)) {
      return Response.json({ error: "Invalid report id." }, { status: 400 });
    }

    const [person] = await db
      .select({ userId: lostPersons.userId })
      .from(lostPersons)
      .where(eq(lostPersons.id, personId))
      .limit(1);
    if (!person) {
      return Response.json({ error: "Report not found." }, { status: 404 });
    }
    if (user.role !== "admin" && person.userId !== user.id) {
      return Response.json({ error: "Only the family who filed this report can see sightings." }, { status: 403 });
    }

    await ensureSightingsTable();
    const rows = await db
      .select()
      .from(sightings)
      .where(eq(sightings.personId, personId))
      .orderBy(desc(sightings.createdAt))
      .limit(200);

    return Response.json({ sightings: rows });
  } catch (error) {
    console.error("SIGHTINGS LIST ERROR:", error);
    return Response.json({ error: "Failed to load sightings." }, { status: 500 });
  }
}
