"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Info, Mail, MapPin, Phone, Ruler, Shirt, UserRound } from "lucide-react";
import Card, { CardTitle } from "../ui/Card";
import MissingBanner from "../ui/MissingBanner";
import PersonPhoto from "../ui/PersonPhoto";
import StatusPill from "../ui/StatusPill";
import CaseActions from "./CaseActions";
import Poster from "./Poster";
import SightingForm from "./SightingForm";
import { formatDate } from "@/lib/time";
import { telHref } from "@/lib/contact";

function Row({ icon: Icon, label, children }) {
  if (!children) return null;
  return (
    <div className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ink-3" />
      <div className="min-w-0">
        <p className="text-sm text-ink-3">{label}</p>
        <p className="mt-0.5 text-[16px] leading-relaxed text-ink">{children}</p>
      </div>
    </div>
  );
}

/**
 * One case, laid out for action. Used by the public page and the family's own page.
 * - top: optional bar (back link, owner tools)
 * - side: extra cards for the right column (sightings list for the family)
 */
export default function CaseView({ person, top = null, side = null, audience = "public" }) {
  const showSightingForm = audience === "public";
  const [publicUrl, setPublicUrl] = useState(`/browse/${person.id}`);

  useEffect(() => {
    // Full link only exists in the browser; set it once after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPublicUrl(`${window.location.origin}/browse/${person.id}`);
  }, [person.id]);

  const facts = [person.age ? `${person.age} years old` : null, person.gender].filter(Boolean).join(", ");
  const tel = telHref(person.contactPhone);

  return (
    <>
      <div className="mx-auto w-full max-w-[1760px]">
        {top}

        <div className="grid gap-6 lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(320px,420px)_minmax(0,1fr)_minmax(340px,400px)]">
          {/* Photo */}
          <div className="lg:sticky lg:top-8 lg:row-span-2 lg:self-start">
            <PersonPhoto
              person={person}
              className="aspect-[4/5] w-full max-h-[62vh] lg:max-h-none"
              rounded="rounded-3xl"
            />
            {person.isSample && (
              <p className="mt-3 flex items-center gap-2 text-sm text-ink-3">
                <Info aria-hidden="true" className="size-4" />
                Sample case for the demo. This person is not real.
              </p>
            )}
          </div>

          {/* Main column */}
          <div className="min-w-0 space-y-5 lg:col-start-2 lg:row-start-1">
            <header>
              <div className="flex flex-wrap items-center gap-3">
                <StatusPill status={person.status} />
                {facts && <span className="text-[15px] text-ink-2">{facts}</span>}
              </div>
              <h1 className="mt-3 font-display text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl xl:text-7xl">
                {person.fullName}
              </h1>
            </header>

            <MissingBanner person={person} />

            <CaseActions person={person} publicUrl={publicUrl} audience={audience} />

            <div className="grid gap-5 xl:grid-cols-2">
              <Card>
                <CardTitle icon={MapPin}>Last seen</CardTitle>
                <div className="divide-y divide-line">
                  <Row icon={MapPin} label="Place">{person.lastSeenLocation || "Not given"}</Row>
                  <Row icon={CalendarDays} label="Date">{person.lastSeenDate ? formatDate(person.lastSeenDate) : "Not given"}</Row>
                  <Row icon={Shirt} label="Wearing">{person.clothingDescription}</Row>
                </div>
              </Card>

              <Card>
                <CardTitle icon={UserRound}>How to recognise them</CardTitle>
                <div className="divide-y divide-line">
                  <Row icon={Ruler} label="Height">{person.height || "Not given"}</Row>
                  <Row icon={UserRound} label="Complexion">{person.complexion}</Row>
                  <Row icon={Info} label="Marks, scars or glasses">{person.identifyingMarks}</Row>
                </div>
              </Card>
            </div>

            {person.description && (
              <Card>
                <CardTitle icon={Info}>What happened</CardTitle>
                <p className="whitespace-pre-line text-[16px] leading-relaxed text-ink-2">{person.description}</p>
              </Card>
            )}

            <Card>
              <CardTitle icon={Phone}>{audience === "family" ? "Your contact details (shown on the case)" : "Contact the family"}</CardTitle>
              {person.reporterName || person.contactPhone || person.contactEmail ? (
                <div className="space-y-2 text-[16px]">
                  {person.reporterName && (
                    <p className="text-ink">
                      {person.reporterName}
                      {person.reporterRelation && <span className="text-ink-2"> ({person.reporterRelation})</span>}
                    </p>
                  )}
                  {person.contactPhone &&
                    (tel ? (
                      <a href={tel} className="flex min-h-11 items-center gap-2 font-semibold text-brand-soft">
                        <Phone aria-hidden="true" className="size-4" />
                        {person.contactPhone}
                      </a>
                    ) : (
                      <p className="text-ink-2">{person.contactPhone}</p>
                    ))}
                  {person.contactEmail && (
                    <a href={`mailto:${person.contactEmail}`} className="flex min-h-11 items-center gap-2 break-all font-semibold text-brand-soft">
                      <Mail aria-hidden="true" className="size-4 shrink-0" />
                      {person.contactEmail}
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-[15px] text-ink-2">The family hasn&apos;t added contact details. Use the sighting form to reach them.</p>
              )}
            </Card>

          </div>

          {/* Sightings: under the details, or a third column on wide screens */}
          <aside className="min-w-0 space-y-5 lg:col-start-2 lg:row-start-2 2xl:col-start-3 2xl:row-span-2 2xl:row-start-1 2xl:self-start">
            {side}
            {showSightingForm && !person.isSample && <SightingForm person={person} />}
            {showSightingForm && person.isSample && (
              <Card>
                <CardTitle icon={Info}>This is a sample case</CardTitle>
                <p className="text-[15px] leading-relaxed text-ink-2">
                  It shows how a real case looks, so there is no family to send a sighting to. Real cases have a form here to tell
                  the family where and when you saw the person.
                </p>
              </Card>
            )}
          </aside>
        </div>
      </div>

      <Poster person={person} publicUrl={publicUrl} />
    </>
  );
}
