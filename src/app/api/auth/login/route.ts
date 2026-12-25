import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSession, type UserRole } from "@/lib/auth";
import { blocked, hashKey, hit, tooMany, visitorKey } from "@/lib/rate-limit";
import { DEMO_EMAIL } from "@/lib/demo";

export async function POST(req: Request) {
  try {
    // Only failed sign-ins count, so many staff behind one office connection are not locked out.
    const visitorBucket = `login-fail:${visitorKey(req)}`;
    const limited = await blocked(visitorBucket, 20, 15 * 60);
    if (!limited.ok) return tooMany("Too many failed sign-ins from this connection.", limited.retryAfter);

    const body = await req.json().catch(() => ({}));

    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    const password = String(body.password || "");

    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    // Also limit guesses on one account from many connections (the shared demo account is exempt).
    const accountBucket = email !== DEMO_EMAIL ? `login-fail-account:${hashKey(email)}` : null;
    if (accountBucket) {
      const perAccount = await blocked(accountBucket, 10, 15 * 60);
      if (!perAccount.ok) return tooMany("Too many failed sign-ins for this account.", perAccount.retryAfter);
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      await hit(visitorBucket, 1_000_000, 15 * 60);
      if (accountBucket) await hit(accountBucket, 1_000_000, 15 * 60);
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const role = user.role as UserRole;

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

    return Response.json({ error: "Something went wrong." }, { status: 500 });
  }
}
