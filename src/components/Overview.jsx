"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck, Eye, FolderOpen, Plus } from "lucide-react";
import { useAuth } from "./AuthProvider";
import CaseRow from "./case/CaseRow";
import Button from "./ui/Button";
import Card, { CardTitle } from "./ui/Card";

const FIRST_DAY = [
  { title: "Tell the police", text: "File a missing-person report at the nearest police station. You don't have to wait 24 hours." },
  { title: "Share the case", text: "Send the link to family, neighbours and local WhatsApp groups. More eyes, more sightings." },
  { title: "Put up posters", text: "Print the poster and put it up near the place they were last seen." },
  { title: "Call hospitals and shelters", text: "Ask nearby hospitals, shelters and bus or train stations to look out for them." },
];

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="rounded-2xl border border-line bg-surface/90 p-4">
      <Icon aria-hidden="true" className={`size-5 ${tone}`} />
      <p className="mt-3 font-display text-4xl font-bold leading-none text-ink">{value ?? "–"}</p>
      <p className="mt-1 text-sm text-ink-2">{label}</p>
    </div>
  );
}

// The family's home: their cases, what's new, and what to do next.
export default function Overview() {
  const { user } = useAuth();
  const [persons, setPersons] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/persons", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => active && setPersons(d.persons || []))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const firstName = user?.name?.split(" ")[0] || "there";
  const openCases = persons?.filter((p) => p.status !== "found") || [];
  const found = persons?.filter((p) => p.status === "found").length;
  const sightings = persons?.reduce((n, p) => n + (p.sightingCount || 0), 0);
  const sorted = persons ? [...openCases, ...persons.filter((p) => p.status === "found")] : [];

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0 space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Hello, {firstName}</h1>
            <p className="mt-1 text-[16px] text-ink-2">
              {persons === null
                ? "Loading your cases…"
                : openCases.length === 0
                  ? "You have no open cases."
                  : openCases.length === 1
                    ? "You have 1 open case. Keep sharing it."
                    : `You have ${openCases.length} open cases. Keep sharing them.`}
            </p>
          </div>
          {persons?.length > 0 && (
            <Button href="/dashboard/persons/new" icon={Plus} className="hidden sm:inline-flex">
              Report someone missing
            </Button>
          )}
        </header>

        {failed && (
          <p role="alert" className="rounded-xl bg-alert/10 px-4 py-3 text-[15px] text-alert ring-1 ring-alert/30">
            Your cases could not be loaded. Check your connection and refresh the page.
          </p>
        )}

        {persons?.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            <Stat icon={FolderOpen} label="Open cases" value={openCases.length} tone="text-alert" />
            <Stat icon={Eye} label="Sightings received" value={sightings} tone="text-brand-soft" />
            <Stat icon={CircleCheck} label="Found" value={found} tone="text-found" />
          </div>
        )}

        {persons === null && !failed && (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-raised" />
            ))}
          </div>
        )}

        {persons?.length === 0 && (
          <Card className="flex flex-col items-center gap-5 px-6 py-10 text-center sm:flex-row sm:text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/detective/front.webp" alt="" aria-hidden="true" width="438" height="520" className="w-28 shrink-0" />
            <div>
              <h2 className="text-xl font-semibold">Is someone you love missing?</h2>
              <p className="mt-2 max-w-lg text-[16px] text-ink-2">
                Post their case with a photo and where they were last seen. You get a page you can share and a poster you can print.
                It takes about two minutes.
              </p>
              <Button href="/dashboard/persons/new" icon={Plus} size="lg" className="mt-5">
                Report someone missing
              </Button>
            </div>
          </Card>
        )}

        {persons?.length > 0 && (
          <section aria-labelledby="your-cases">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="your-cases" className="text-lg font-semibold">Your cases</h2>
              <Link href="/my-reports" className="text-[15px] font-semibold text-brand-soft hover:underline">
                Search your cases
              </Link>
            </div>
            <ul className="space-y-3 @container">
              {sorted.slice(0, 6).map((p) => (
                <CaseRow key={p.id} person={p} />
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className="xl:pt-2">
        <Card>
          <CardTitle>In the first 24 hours</CardTitle>
          <ol className="space-y-4">
            {FIRST_DAY.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/20 text-sm font-semibold text-brand-soft">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink">{step.title}</p>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-ink-2">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </aside>
    </div>
  );
}
