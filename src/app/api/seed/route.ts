import { db } from "@/db";
import { users, lostPersons } from "@/db/schema";
import { and, eq, inArray, lt, notInArray } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";
import { hit, tooMany, visitorKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// Demo portraits are AI-generated faces of people who do not exist.
// Cases without one show the app's normal "No photo added" placeholder.
const DEMO_PHOTOS: Record<string, string> = {
  "Aarav Sharma": "/demo/aarav-sharma.webp",
};

const DEMO_PEOPLE = [
  {
    fullName: "Aarav Sharma",
    age: 8,
    gender: "Male",
    height: "4'2\"",
    complexion: "Fair",
    identifyingMarks: "Small scar on left eyebrow, mole on right cheek",
    lastSeenLocation: "Central Park, Sector 21, New Delhi",
    lastSeenDate: "2026-01-14",
    clothingDescription: "Red hoodie, blue jeans, white sneakers",
    status: "missing",
    description:
      "Went to buy candy from a nearby shop and did not return. Last seen playing near the park fountain.",
    reporterName: "Priya Sharma",
    reporterRelation: "Mother",
    contactPhone: "+91 98100 12345",
    contactEmail: "priya.sharma@example.com",
  },
  {
    fullName: "Meera Iyer",
    age: 72,
    gender: "Female",
    height: "5'1\"",
    complexion: "Wheatish",
    identifyingMarks: "Wears thick glasses, walks with a cane",
    lastSeenLocation: "Marina Beach Road, Chennai",
    lastSeenDate: "2026-02-02",
    clothingDescription: "Cream saree with green border, brown slippers",
    status: "investigating",
    description:
      "Suffers from early-stage dementia. Wandered away from home during the morning walk.",
    reporterName: "Ravi Iyer",
    reporterRelation: "Son",
    contactPhone: "+91 90000 55221",
    contactEmail: "ravi.iyer@example.com",
  },
  {
    fullName: "Daniel Okoye",
    age: 24,
    gender: "Male",
    height: "5'11\"",
    complexion: "Dark",
    identifyingMarks: "Tattoo of an eagle on right forearm",
    lastSeenLocation: "Downtown Bus Terminal, Lagos",
    lastSeenDate: "2026-01-28",
    clothingDescription: "Black t-shirt, khaki cargo pants, backpack",
    status: "found",
    description:
      "Reunited with family after being identified at a shelter. Case resolved successfully.",
    reporterName: "Grace Okoye",
    reporterRelation: "Sister",
    contactPhone: "+234 803 123 4567",
    contactEmail: "grace.okoye@example.com",
  },
  {
    fullName: "Sofia Martinez",
    age: 16,
    gender: "Female",
    height: "5'4\"",
    complexion: "Olive",
    identifyingMarks: "Braces, pierced ears, birthmark on neck",
    lastSeenLocation: "Riverside High School, Austin, TX",
    lastSeenDate: "2026-02-10",
    clothingDescription: "School uniform - navy blazer and grey skirt",
    status: "missing",
    description:
      "Did not return home after school. Phone last active near the downtown metro station.",
    reporterName: "Carlos Martinez",
    reporterRelation: "Father",
    contactPhone: "+1 (512) 555-0198",
    contactEmail: "carlos.m@example.com",
  },
  {
    fullName: "Hassan Ali",
    age: 45,
    gender: "Male",
    height: "5'8\"",
    complexion: "Medium",
    identifyingMarks: "Beard, missing upper front tooth",
    lastSeenLocation: "Old City Market, Lahore",
    lastSeenDate: "2026-01-05",
    clothingDescription: "Grey shalwar kameez, black waistcoat",
    status: "investigating",
    description:
      "Left for work at the market and never reached his shop. Family filed a report the next morning.",
    reporterName: "Ayesha Ali",
    reporterRelation: "Wife",
    contactPhone: "+92 300 1122334",
    contactEmail: "ayesha.ali@example.com",
  },
];

export async function POST(req: Request) {
  const limited = await hit(`seed:${visitorKey(req)}`, 20, 60 * 60);
  if (!limited.ok) return tooMany("The demo was reset many times from this connection.", limited.retryAfter);

  // Ensure demo user exists
  let [demo] = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1);

  if (!demo) {
    const passwordHash = await hashPassword(DEMO_PASSWORD);
    [demo] = await db
      .insert(users)
      .values({ name: "Demo Family", email: DEMO_EMAIL, passwordHash, role: "reporter" })
      .returning();
  } else if (demo.role === "finder") {
    // The demo family must be able to post and edit cases like any real family.
    [demo] = await db
      .update(users)
      .set({ role: "reporter" })
      .where(eq(users.id, demo.id))
      .returning();
  }

  // The demo login is public, so anyone can change the sample cases. Each call puts
  // them back: canonical fields restored, missing ones re-added, and cases a visitor
  // added more than an hour ago removed (newer ones stay so a visitor mid-tour keeps theirs).
  const canonical = (p: (typeof DEMO_PEOPLE)[number]) => ({
    age: p.age,
    gender: p.gender,
    height: p.height,
    complexion: p.complexion,
    identifyingMarks: p.identifyingMarks,
    photoUrl: DEMO_PHOTOS[p.fullName] ?? null,
    lastSeenLocation: p.lastSeenLocation,
    lastSeenDate: p.lastSeenDate,
    clothingDescription: p.clothingDescription,
    status: p.status,
    description: p.description,
    reporterName: p.reporterName,
    reporterRelation: p.reporterRelation,
    contactPhone: p.contactPhone,
    contactEmail: p.contactEmail,
  });
  const names = DEMO_PEOPLE.map((p) => p.fullName);
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);

  await db
    .delete(lostPersons)
    .where(and(eq(lostPersons.userId, demo.id), notInArray(lostPersons.fullName, names), lt(lostPersons.createdAt, hourAgo)));

  const existing = await db
    .select({ id: lostPersons.id, fullName: lostPersons.fullName })
    .from(lostPersons)
    .where(and(eq(lostPersons.userId, demo.id), inArray(lostPersons.fullName, names)));
  const have = new Set(existing.map((c) => c.fullName));

  for (const p of DEMO_PEOPLE) {
    if (have.has(p.fullName)) {
      await db
        .update(lostPersons)
        .set({ ...canonical(p), updatedAt: new Date() })
        .where(and(eq(lostPersons.userId, demo.id), eq(lostPersons.fullName, p.fullName)));
    } else {
      await db.insert(lostPersons).values({ userId: demo.id, fullName: p.fullName, ...canonical(p) });
    }
  }

  return Response.json({
    ok: true,
    credentials: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
  });
}
