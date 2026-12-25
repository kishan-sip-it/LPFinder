"use client";

import { useState } from "react";
import { Check, MessageCircle, Phone, Printer, Share2 } from "lucide-react";
import Button from "../ui/Button";
import { telHref, whatsappHref } from "@/lib/contact";
import { missingLabel } from "@/lib/time";

export function shareText(person) {
  const when = person.status === "found" ? "Found" : missingLabel(person.lastSeenDate);
  const where = person.lastSeenLocation ? ` Last seen at ${person.lastSeenLocation}.` : "";
  return `Have you seen ${person.fullName}? ${when}.${where} Please share.`;
}

// The things a helper does with a case: call, WhatsApp, share, print.
// audience "public": reach the family. audience "family": spread the case.
export default function CaseActions({ person, publicUrl, audience = "public" }) {
  const [copied, setCopied] = useState(false);
  const call = telHref(person.contactPhone);
  const wa = whatsappHref(person.contactPhone, `Hello, I'm contacting you about ${person.fullName}. ${publicUrl}`);
  const shareWa = `https://wa.me/?text=${encodeURIComponent(`${shareText(person)} ${publicUrl}`)}`;

  const share = async () => {
    const data = { title: `Missing: ${person.fullName}`, text: shareText(person), url: publicUrl };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link:", publicUrl);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
      {audience === "public" && call && (
        <Button href={call} icon={Phone} size="lg" className="col-span-2 sm:col-span-1">
          Call the family
        </Button>
      )}
      {audience === "public" && wa && (
        <Button href={wa} external icon={MessageCircle} variant="secondary" size="lg">
          WhatsApp the family
        </Button>
      )}
      {audience === "family" && (
        <Button href={shareWa} external icon={MessageCircle} size="lg" className="col-span-2 sm:col-span-1">
          Share on WhatsApp
        </Button>
      )}
      <Button onClick={share} icon={copied ? Check : Share2} variant="secondary" size="lg" aria-live="polite">
        {copied ? "Link copied" : "Share link"}
      </Button>
      <Button onClick={() => window.print()} icon={Printer} variant="secondary" size="lg">
        Print poster
      </Button>
    </div>
  );
}
