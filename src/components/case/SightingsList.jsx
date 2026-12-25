"use client";

import { useEffect, useState } from "react";
import { Clock, Eye, MapPin, Phone, UserRound } from "lucide-react";
import Card, { CardTitle } from "../ui/Card";
import { contactKind, telHref } from "@/lib/contact";

function when(s) {
  const value = s.seenAt || s.createdAt;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value || "";
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

// What strangers have reported. Visible only to the family and admins.
export default function SightingsList({ personId, className = "" }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(`/api/persons/${personId}/sightings`, { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Sightings could not be loaded.");
        return d;
      })
      .then((d) => alive && setItems(d.sightings || []))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [personId]);

  return (
    <Card className={className}>
      <CardTitle
        icon={Eye}
        aside={items?.length ? <span className="rounded-full bg-brand/20 px-2.5 py-0.5 text-sm font-semibold text-brand-soft">{items.length}</span> : null}
      >
        Sightings from the public
      </CardTitle>

      {error && <p className="text-base text-alert">{error}</p>}
      {!error && items === null && <div className="h-16 animate-pulse rounded-xl bg-raised" />}
      {items && items.length === 0 && (
        <p className="text-base text-ink-2">
          No sightings yet. Share the case so more people see the photo. When someone sends a sighting, it shows up here.
        </p>
      )}
      {items && items.length >= 200 && <p className="mb-3 text-sm text-ink-3">Showing the newest 200 sightings.</p>}
      {items && items.length > 0 && (
        <ol className="space-y-3">
          {items.map((s) => {
            const kind = contactKind(s.reporterContact);
            const tel = kind === "phone" ? telHref(s.reporterContact) : null;
            return (
              <li key={s.id} className="rounded-xl border border-line bg-night/50 p-4">
                <p className="flex items-start gap-2 font-semibold text-ink">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-soft" />
                  {s.location}
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm text-ink-3">
                  <Clock aria-hidden="true" className="size-3.5" />
                  {when(s)}
                </p>
                <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-ink-2">{s.details}</p>
                {(s.reporterName || s.reporterContact) && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 text-sm text-ink-2">
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound aria-hidden="true" className="size-4" />
                      {s.reporterName || "Someone"}
                    </span>
                    {s.reporterContact &&
                      (tel ? (
                        <a href={tel} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-soft">
                          <Phone aria-hidden="true" className="size-4" />
                          {s.reporterContact}
                        </a>
                      ) : kind === "email" ? (
                        <a href={`mailto:${s.reporterContact}`} className="min-h-11 content-center font-semibold text-brand-soft">
                          {s.reporterContact}
                        </a>
                      ) : (
                        <span className="font-semibold text-ink">{s.reporterContact}</span>
                      ))}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
