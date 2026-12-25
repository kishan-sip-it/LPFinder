"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatDate, missingLabel } from "@/lib/time";
import { posterContact, posterDescription } from "@/lib/poster";

// Black-on-white A4 poster. Hidden on screen; the only thing printed from a case page.
// Rendered straight into <body> so print CSS can hide everything else.
export default function Poster({ person, publicUrl }) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<PosterBody person={person} publicUrl={publicUrl} />, document.body);
}

function PosterBody({ person, publicUrl }) {
  const contact = posterContact(person, publicUrl);
  const hasPhoto = person.photoUrl && !person.photoUrl.startsWith("data:image/svg");
  const facts = [
    person.age ? `${person.age} years old` : null,
    person.gender,
    person.height ? `Height ${person.height}` : null,
    person.complexion ? `${person.complexion} complexion` : null,
  ].filter(Boolean);

  return (
    <div className="rf-poster" aria-hidden="true">
      <div style={{ border: "6px solid #000", padding: "10mm", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        <p style={{ fontFamily: "var(--font-display)", fontSize: "64pt", fontWeight: 700, lineHeight: 1, margin: 0, textAlign: "center", letterSpacing: "0.04em" }}>
          {person.status === "found" ? "FOUND" : "MISSING"}
        </p>
        <p style={{ textAlign: "center", fontSize: "14pt", margin: "2mm 0 6mm" }}>
          {person.status === "found" ? "Thank you for your help." : missingLabel(person.lastSeenDate)}
        </p>
        <div style={{ display: "flex", gap: "8mm", alignItems: "flex-start" }}>
          {hasPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={person.photoUrl} alt="" style={{ width: "80mm", height: "100mm", objectFit: "cover", border: "1px solid #000" }} />
          )}
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "34pt", fontWeight: 700, lineHeight: 1.05, margin: 0 }}>{person.fullName}</p>
            {facts.length > 0 && <p style={{ fontSize: "13pt", margin: "3mm 0 0" }}>{facts.join(", ")}</p>}
            {person.lastSeenLocation && (
              <p style={{ fontSize: "13pt", margin: "5mm 0 0" }}>
                <b>Last seen:</b> {person.lastSeenLocation}
                {person.lastSeenDate ? `, ${formatDate(person.lastSeenDate)}` : ""}
              </p>
            )}
            {person.clothingDescription && (
              <p style={{ fontSize: "13pt", margin: "3mm 0 0" }}>
                <b>Wearing:</b> {person.clothingDescription}
              </p>
            )}
            {person.identifyingMarks && (
              <p style={{ fontSize: "13pt", margin: "3mm 0 0" }}>
                <b>Marks:</b> {person.identifyingMarks}
              </p>
            )}
          </div>
        </div>
        {person.description && <p style={{ fontSize: "12pt", margin: "6mm 0 0" }}>{posterDescription(person.description)}</p>}
        <div style={{ marginTop: "auto", borderTop: "3px solid #000", paddingTop: "5mm", textAlign: "center" }}>
          <p style={{ fontSize: "15pt", margin: 0 }}>{contact.lead}</p>
          <p style={{ fontFamily: "var(--font-display)", fontSize: contact.big === publicUrl ? "20pt" : "40pt", fontWeight: 700, margin: "2mm 0", overflowWrap: "anywhere" }}>{contact.big}</p>
          {contact.extra && <p style={{ fontSize: "13pt", margin: "0 0 2mm" }}>{contact.extra}</p>}
          {person.reporterName && (
            <p style={{ fontSize: "12pt", margin: 0 }}>
              {person.reporterName}
              {person.reporterRelation ? ` (${person.reporterRelation})` : ""}
            </p>
          )}
          <p style={{ fontSize: "11pt", margin: "4mm 0 0" }}>Or send a sighting online: {publicUrl}</p>
        </div>
      </div>
    </div>
  );
}
