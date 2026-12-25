// Phone links for the "Call family" and "WhatsApp" buttons.

function digits(phone) {
  if (!phone || typeof phone !== "string") return null;
  const plus = phone.trim().startsWith("+");
  const d = phone.replace(/\D/g, "");
  if (d.length < 6) return null;
  return { plus, d };
}

export function telHref(phone) {
  const p = digits(phone);
  return p ? `tel:${p.plus ? "+" : ""}${p.d}` : null;
}

export function whatsappHref(phone, text) {
  const p = digits(phone);
  return p ? `https://wa.me/${p.d}?text=${encodeURIComponent(text || "")}` : null;
}
