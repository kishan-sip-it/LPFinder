import { checkLastSeenDate } from "./dates.js";

// Server-side rules for a case. Every field is checked here before it reaches the database.
const TEXT = {
  fullName: { max: 160, label: "Full name" },
  gender: { max: 20, label: "Gender" },
  height: { max: 40, label: "Height" },
  complexion: { max: 60, label: "Complexion" },
  identifyingMarks: { max: 1000, label: "Marks, scars or glasses" },
  lastSeenLocation: { max: 240, label: "Place last seen" },
  clothingDescription: { max: 1000, label: "What they were wearing" },
  description: { max: 3000, label: "What happened" },
  reporterName: { max: 160, label: "Your name" },
  reporterRelation: { max: 80, label: "Your relation to them" },
  contactPhone: { max: 60, label: "Phone number" },
  contactEmail: { max: 255, label: "Email" },
};
const FIELDS = [...Object.keys(TEXT), "age", "lastSeenDate", "photoUrl"];
const PHOTO_MAX = 2_000_000; // about 1.5 MB of image; the app shrinks photos well below this
const PHOTO_DATA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const PHOTO_DEMO = /^\/demo\/[a-z0-9-]+\.webp$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(error) {
  return { ok: false, error };
}

// partial: only check and return the fields that were sent (editing a case).
export function cleanPerson(body, { partial = false, now = new Date() } = {}) {
  if (!body || typeof body !== "object") return fail("The case details could not be read.");
  const values = {};

  for (const key of FIELDS) {
    const sent = body[key] !== undefined;
    if (partial && !sent) continue;
    const raw = body[key];

    if (key in TEXT) {
      const { max, label } = TEXT[key];
      if (raw !== undefined && raw !== null && typeof raw !== "string") return fail(`${label} must be text.`);
      const v = (raw || "").trim();
      if (v.length > max) return fail(`${label} is too long (${max} characters at most).`);
      values[key] = v || null;
    } else if (key === "age") {
      if (raw === undefined || raw === null || raw === "") values.age = null;
      else {
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 0 || n > 130) return fail("Age must be a whole number from 0 to 130.");
        values.age = n;
      }
    } else if (key === "lastSeenDate") {
      const r = checkLastSeenDate(raw, now);
      if (!r.ok) return fail(r.error);
      values.lastSeenDate = r.value;
    } else if (key === "photoUrl") {
      if (raw === undefined || raw === null || raw === "") values.photoUrl = null;
      else if (typeof raw !== "string" || !(PHOTO_DEMO.test(raw) || (raw.length <= PHOTO_MAX && PHOTO_DATA.test(raw)))) {
        return fail("The photo must be a JPEG, PNG or WebP image under 1.5 MB. Choose the photo again.");
      } else values.photoUrl = raw;
    }
  }

  if ((!partial || body.fullName !== undefined) && !values.fullName) {
    return fail("Enter their full name so people can recognise the case.");
  }
  if (values.contactEmail && !EMAIL.test(values.contactEmail)) {
    return fail("Enter an email address like name@example.com.");
  }
  return { ok: true, values };
}
