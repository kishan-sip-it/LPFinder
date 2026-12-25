// Phone links for the "Call family" and "WhatsApp" buttons.

function digits(phone) {
  if (!phone || typeof phone !== "string") return null;
  const trimmed = phone.trim();
  const d = trimmed.replace(/\D/g, "");
  if (d.length < 6) return null;
  return { plus: trimmed.startsWith("+"), intl00: !trimmed.startsWith("+") && d.startsWith("00"), d };
}

export function telHref(phone) {
  const p = digits(phone);
  return p ? `tel:${p.plus ? "+" : ""}${p.d}` : null;
}

// WhatsApp needs the country code. Without "+" or "00" we can't know it, so no link.
export function whatsappHref(phone, text) {
  const p = digits(phone);
  if (!p || (!p.plus && !p.intl00)) return null;
  const number = p.intl00 ? p.d.slice(2) : p.d;
  return `https://wa.me/${number}?text=${encodeURIComponent(text || "")}`;
}

export function hasCountryCode(phone) {
  const p = digits(phone);
  return Boolean(p && (p.plus || p.intl00));
}

// What someone typed in a free "phone or email" box.
export function contactKind(value) {
  if (!value || typeof value !== "string") return "text";
  if (value.includes("@")) return "email";
  return digits(value) ? "phone" : "text";
}
