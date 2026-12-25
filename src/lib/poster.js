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

// Keep the poster on one A4 page: cut a long description at a word boundary.
export function posterDescription(text, max = 500) {
  if (!text) return "";
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
