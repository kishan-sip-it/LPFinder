import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSession, type UserRole } from "@/lib/auth";
import { hit, tooMany, visitorKey } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const limited = await hit(`register:${visitorKey(req)}`, 20, 60 * 60);
    if (!limited.ok) return tooMany("Too many accounts were made from this connection.", limited.retryAfter);

    const body = await req.json().catch(() => ({}));

    const name = String(body.name || "").trim();

    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    const password = String(body.password || "");

    if (!name || !email || !password) {
      return Response.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    if (name.length > 160) {
      return Response.json({ error: "Name is too long (160 characters at most)." }, { status: 400 });
    }
    if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Enter an email address like name@example.com." }, { status: 400 });
    }
    // bcrypt only reads the first 72 bytes, so longer passwords are refused rather than silently cut.
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      return Response.json(
        { error: "Choose a password of 8 to 72 characters." },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    // Public registration is always a reporter.
    // Admin is never self-assignable.
    const role: UserRole = "reporter";

    const [user] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role,
      })
      .returning();

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role,
    });

    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
    });
  } catch (e) {
    console.error(e);

    return Response.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}