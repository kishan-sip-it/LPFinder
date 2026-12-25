import { db } from "@/db";
import { lostPersons } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { cleanPerson } from "@/lib/person-fields";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const STATUSES = ["missing", "investigating", "found"] as const;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const personId = Number(id);

    if (!Number.isInteger(personId)) {
      return Response.json(
        { error: "Invalid report id." },
        { status: 400 }
      );
    }

    const rows = await db
      .select()
      .from(lostPersons)
      .where(eq(lostPersons.id, personId))
      .limit(1);

    const person = rows[0];

    if (!person) {
      return Response.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    const isAdmin = user.role === "admin";
    const isOwner = person.userId === user.id;

    if (!isAdmin && !isOwner) {
      return Response.json(
        { error: "You do not have access to this report." },
        { status: 403 }
      );
    }

    return Response.json({ person });
  } catch (error) {
    console.error("PRIVATE PERSON DETAIL GET ERROR:", error);

    return Response.json(
      { error: "Failed to load report." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    if (user.role === "finder") {
      return Response.json(
        { error: "Finders cannot edit reports." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const personId = Number(id);

    if (!Number.isInteger(personId)) {
      return Response.json(
        { error: "Invalid report id." },
        { status: 400 }
      );
    }

    const existingRows = await db
      .select()
      .from(lostPersons)
      .where(eq(lostPersons.id, personId))
      .limit(1);

    const existing = existingRows[0];

    if (!existing) {
      return Response.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    const isAdmin = user.role === "admin";
    const isOwner = existing.userId === user.id;

    if (!isAdmin && !isOwner) {
      return Response.json(
        { error: "You can only edit your own reports." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "The case details could not be read." }, { status: 400 });
    }
    // An unchanged photo is not re-checked, so cases saved before these rules stay editable.
    const incoming = body.photoUrl === existing.photoUrl ? { ...body, photoUrl: undefined } : body;
    const checked = cleanPerson(incoming, { partial: true });
    if (!checked.ok) {
      return Response.json({ error: checked.error }, { status: 400 });
    }

    let status = existing.status;

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !STATUSES.includes(body.status as (typeof STATUSES)[number])
      ) {
        return Response.json(
          { error: "Invalid status." },
          { status: 400 }
        );
      }

      if (!isAdmin && body.status !== existing.status) {
        return Response.json(
          { error: "Only admins can change case status." },
          { status: 403 }
        );
      }

      status = body.status;
    }

    const updatedRows = await db
      .update(lostPersons)
      .set({
        ...checked.values,
        status,
        updatedAt: new Date(),
      })
      .where(eq(lostPersons.id, personId))
      .returning();

    return Response.json({ person: updatedRows[0] });
  } catch (error) {
    console.error("PRIVATE PERSON DETAIL PATCH ERROR:", error);

    return Response.json(
      { error: "Failed to update report." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    if (user.role === "finder") {
      return Response.json(
        { error: "Finders cannot delete reports." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const personId = Number(id);

    if (!Number.isInteger(personId)) {
      return Response.json(
        { error: "Invalid report id." },
        { status: 400 }
      );
    }

    const rows = await db
      .select({
        id: lostPersons.id,
        userId: lostPersons.userId,
      })
      .from(lostPersons)
      .where(eq(lostPersons.id, personId))
      .limit(1);

    const person = rows[0];

    if (!person) {
      return Response.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    const isAdmin = user.role === "admin";
    const isOwner = person.userId === user.id;

    if (!isAdmin && !isOwner) {
      return Response.json(
        { error: "You can only delete your own reports." },
        { status: 403 }
      );
    }

    await db
      .delete(lostPersons)
      .where(eq(lostPersons.id, personId));

    return Response.json({
      success: true,
      message: "Report deleted successfully.",
    });
  } catch (error) {
    console.error("PRIVATE PERSON DETAIL DELETE ERROR:", error);

    return Response.json(
      { error: "Failed to delete report." },
      { status: 500 }
    );
  }
}