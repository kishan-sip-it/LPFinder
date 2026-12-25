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
// size: "sm" for list thumbnails, "lg" for the big case photo.
export default function PersonPhoto({ person, className = "", rounded = "rounded-2xl", size = "lg" }) {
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
      <UserRound aria-hidden="true" className={size === "sm" ? "size-6 opacity-70" : "size-20 opacity-60"} strokeWidth={1.25} />
      <span className={`font-display font-semibold tracking-wide text-ink-2 ${size === "sm" ? "text-sm" : "text-4xl"}`}>
        {initials(person?.fullName)}
      </span>
      {size !== "sm" && <span className="text-sm text-ink-3">No photo added</span>}
    </div>
  );
}
