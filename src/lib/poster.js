// The contact block at the bottom of the printed poster.
export function posterContact(person, publicUrl) {
  const first = (person.fullName || "").split(" ")[0] || "them";
  if (person.contactPhone) {
    return {
      lead: `If you have seen ${first}, please call`,
      big: person.contactPhone,
      extra: person.contactEmail ? `or email ${person.contactEmail}` : null,
    };
  }
  if (person.contactEmail) {
    return { lead: `If you have seen ${first}, please email`, big: person.contactEmail, extra: null };
  }
  return { lead: `If you have seen ${first}, please tell the family at`, big: publicUrl, extra: null };
}
