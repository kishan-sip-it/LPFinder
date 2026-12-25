export type PersonValues = {
  fullName?: string; // never null: an empty name is refused
  gender?: string | null;
  height?: string | null;
  complexion?: string | null;
  identifyingMarks?: string | null;
  lastSeenLocation?: string | null;
  clothingDescription?: string | null;
  description?: string | null;
  reporterName?: string | null;
  reporterRelation?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  age?: number | null;
  lastSeenDate?: string | null;
  photoUrl?: string | null;
};

export function cleanPerson(
  body: unknown,
  options?: { partial?: boolean; now?: Date }
): { ok: true; values: PersonValues } | { ok: false; error: string };
