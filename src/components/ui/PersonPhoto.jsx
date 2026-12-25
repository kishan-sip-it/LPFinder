import { UserRound } from "lucide-react";

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");
}

// The person's photo, or a calm placeholder when there isn't one.
// Old demo avatars (SVG initials) count as "no photo".
export default function PersonPhoto({ person, className = "", rounded = "rounded-2xl" }) {
  const url = person?.photoUrl;
  const hasPhoto = url && !url.startsWith("data:image/svg");

  if (hasPhoto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`Photo of ${person.fullName}`}
        className={`${rounded} bg-raised object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`No photo of ${person?.fullName || "this person"}`}
      className={`${rounded} flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-raised to-night text-ink-3 ${className}`}
    >
      <UserRound aria-hidden="true" className="size-[38%] max-h-24 opacity-70" strokeWidth={1.25} />
      <span className="font-display text-[clamp(14px,18%,28px)] font-semibold tracking-wide text-ink-2">
        {initials(person?.fullName)}
      </span>
    </div>
  );
}
