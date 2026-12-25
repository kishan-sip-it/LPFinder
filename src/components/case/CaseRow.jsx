"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Eye, MapPin, MessageCircle, Printer } from "lucide-react";
import PersonPhoto from "../ui/PersonPhoto";
import StatusPill from "../ui/StatusPill";
import { missingLabel } from "@/lib/time";
import { shareText } from "./CaseActions";

// One of the family's own cases, with the next things they can do.
export default function CaseRow({ person }) {
  const [origin, setOrigin] = useState("");
  // The full link needs the browser's address; read it after mount so server and client markup match.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin}/browse/${person.id}`;
  const shareWa = `https://wa.me/?text=${encodeURIComponent(`${shareText(person)} ${url}`)}`;
  const open = person.status !== "found";
  const count = person.sightingCount || 0;

  return (
    // Each row is its own size container, so it lays out by its own width (one or two columns).
    <li className="@container">
      <div className="group relative flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface/90 p-4 transition hover:border-brand-soft/50 @3xl:flex-row @3xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <PersonPhoto person={person} size="sm" rounded="rounded-xl" className="h-20 w-16 shrink-0" />
          <div className="min-w-0">
            <Link
              href={`/dashboard/persons/${person.id}`}
              className="block truncate text-lg font-semibold text-ink after:absolute after:inset-0 after:rounded-2xl"
            >
              {person.fullName}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <StatusPill status={person.status} />
              {open && <span className="text-sm font-semibold text-alert">{missingLabel(person.lastSeenDate)}</span>}
            </div>
            {person.lastSeenLocation && (
              <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-ink-3">
                <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">{person.lastSeenLocation}</span>
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 @3xl:justify-end">
          <span
            className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ${
              count ? "bg-brand/20 text-brand-soft" : "text-ink-3"
            }`}
          >
            <Eye aria-hidden="true" className="size-4" />
            {count === 0 ? "No sightings yet" : count === 1 ? "1 sighting" : `${count} sightings`}
          </span>
          {open && (
            <>
              <a
                href={shareWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold text-ink-2 hover:bg-raised hover:text-ink"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
                Share
              </a>
              <Link
                href={`/dashboard/persons/${person.id}?print=1`}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold text-ink-2 hover:bg-raised hover:text-ink"
              >
                <Printer aria-hidden="true" className="size-4" />
                Print poster
              </Link>
            </>
          )}
          <ChevronRight aria-hidden="true" className="hidden size-5 text-ink-3 @3xl:block" />
        </div>
      </div>
    </li>
  );
}
