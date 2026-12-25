import { createHash } from "node:crypto";
import { pool } from "@/db";
import { RATE_DDL, RATE_HIT, RATE_PEEK } from "./rate-ddl";

let ready: Promise<void> | null = null;
function ensureRateTable(): Promise<void> {
  if (!ready) {
    ready = pool
      .query(RATE_DDL)
      .then(() => undefined)
      .catch((err) => {
        ready = null;
        throw err;
      });
  }
  return ready;
}

// Salted hash, so no IP address or email is stored in the limits table.
export function hashKey(value: string): string {
  const salt = process.env.AUTH_SECRET || "local";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex").slice(0, 32);
}

// Who is asking (Vercel sets x-forwarded-for to the client's real address).
export function visitorKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return hashKey(forwarded || req.headers.get("x-real-ip") || "unknown");
}

export type RateResult = { ok: true } | { ok: false; retryAfter: number };

/**
 * Count one request in `bucket`; refuse once `limit` is passed inside `windowSeconds`.
 * If the limiter itself fails, the request goes through (a family must never be blocked by it).
 */
export async function hit(bucket: string, limit: number, windowSeconds: number): Promise<RateResult> {
  try {
    await ensureRateTable();
    const { rows } = await pool.query(RATE_HIT, [bucket.slice(0, 160), windowSeconds]);
    const { hits, retry_after } = rows[0];
    return hits > limit ? { ok: false, retryAfter: Math.max(1, Number(retry_after) || windowSeconds) } : { ok: true };
  } catch (error) {
    console.error("RATE LIMIT ERROR:", error);
    return { ok: true };
  }
}

/** Is `bucket` already over `limit`? Does not count a hit (used to count only failed sign-ins). */
export async function blocked(bucket: string, limit: number, windowSeconds: number): Promise<RateResult> {
  try {
    await ensureRateTable();
    const { rows } = await pool.query(RATE_PEEK, [bucket.slice(0, 160), windowSeconds]);
    if (rows[0] && rows[0].hits >= limit) return { ok: false, retryAfter: Math.max(1, Number(rows[0].retry_after) || windowSeconds) };
    return { ok: true };
  } catch (error) {
    console.error("RATE LIMIT ERROR:", error);
    return { ok: true };
  }
}

export function tooMany(message: string, retryAfter: number): Response {
  const minutes = Math.max(1, Math.ceil(retryAfter / 60));
  return Response.json(
    { error: `${message} Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}
