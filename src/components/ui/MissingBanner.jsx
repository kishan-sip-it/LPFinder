import { CircleCheck, Clock } from "lucide-react";
import { formatDate, missingLabel } from "@/lib/time";

// The single most urgent fact about a case: how long they've been gone (or that they're safe).
export default function MissingBanner({ person, className = "" }) {
  if (person.status === "found") {
    return (
      <div className={`flex items-center gap-3 rounded-xl bg-found/12 px-4 py-3 text-found ring-1 ring-inset ring-found/30 ${className}`}>
        <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
        <p className="font-semibold">Found and safe. Thank you to everyone who helped.</p>
      </div>
    );
  }

  const label = missingLabel(person.lastSeenDate);
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-alert-deep/25 px-4 py-3 ring-1 ring-inset ring-alert/40 ${className}`}>
      <Clock aria-hidden="true" className="size-5 shrink-0 text-alert" />
      <p className="font-display text-2xl font-bold leading-none tracking-wide text-[#ffe4e8]">
        {label === "Date not given" ? "Missing" : label}
      </p>
      {person.lastSeenDate && (
        <p className="text-sm text-ink-2">Last seen {formatDate(person.lastSeenDate)}</p>
      )}
    </div>
  );
}
