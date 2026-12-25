"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, SearchX } from "lucide-react";
import PublicHeader from "./PublicHeader";
import Button from "./ui/Button";
import FilterPills from "./ui/FilterPills";
import PersonPhoto from "./ui/PersonPhoto";
import SearchBox from "./ui/SearchBox";
import StatusPill from "./ui/StatusPill";
import { daysMissing, missingLabel } from "@/lib/time";

const ORDER = { missing: 0, investigating: 1, found: 2 };
const VALID = ["all", "missing", "investigating", "found"];

function PersonCard({ person }) {
  const open = person.status !== "found";
  const facts = [person.age ? `${person.age} years old` : null, person.gender].filter(Boolean).join(", ");
  return (
    <li>
      <Link
        href={`/browse/${person.id}`}
        className="group block h-full overflow-hidden rounded-2xl border border-line bg-surface/90 transition hover:-translate-y-0.5 hover:border-brand-soft/60"
      >
        <div className="relative">
          <PersonPhoto person={person} rounded="rounded-none" className="aspect-[4/5] w-full" />
          <StatusPill status={person.status} className="absolute left-3 top-3 bg-night/80 backdrop-blur" />
          {person.isSample && (
            <span className="absolute bottom-3 left-3 rounded-full bg-night/80 px-2 py-1 text-xs font-medium text-ink-2 backdrop-blur">
              Sample case
            </span>
          )}
        </div>
        <div className="p-4">
          <p className="truncate font-display text-2xl font-bold leading-tight tracking-wide text-ink">{person.fullName}</p>
          {facts && <p className="text-sm text-ink-2">{facts}</p>}
          {open && <p className="mt-2 text-sm font-semibold text-alert">{missingLabel(person.lastSeenDate)}</p>}
          {person.lastSeenLocation && (
            <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              <span className="line-clamp-2">{person.lastSeenLocation}</span>
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}

// Public list of cases: the place helpers come to recognise a face.
export default function PublicPersonsList() {
  const router = useRouter();
  const params = useSearchParams();
  const initial = VALID.includes(params.get("status")) ? params.get("status") : "all";
  const [filter, setFilter] = useState(initial);
  const [q, setQ] = useState("");
  const [persons, setPersons] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/public/persons", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => active && setPersons(d.persons || []))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const changeFilter = (f) => {
    setFilter(f);
    router.replace(f === "all" ? "/browse" : `/browse?status=${f}`, { scroll: false });
  };

  const counts = useMemo(() => {
    const c = { all: 0, missing: 0, investigating: 0, found: 0 };
    for (const p of persons || []) {
      c.all += 1;
      if (p.status in c) c[p.status] += 1;
    }
    return c;
  }, [persons]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (persons || [])
      .filter(
        (p) =>
          (filter === "all" || p.status === filter) &&
          (!needle ||
            p.fullName.toLowerCase().includes(needle) ||
            (p.lastSeenLocation || "").toLowerCase().includes(needle) ||
            (p.description || "").toLowerCase().includes(needle))
      )
      .sort((a, b) => {
        const s = (ORDER[a.status] ?? 3) - (ORDER[b.status] ?? 3);
        if (s) return s;
        return (daysMissing(a.lastSeenDate) ?? 1e9) - (daysMissing(b.lastSeenDate) ?? 1e9);
      });
  }, [persons, filter, q]);

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto w-full max-w-[1760px] px-4 pb-16 sm:px-6 lg:px-10">
        <header className="mt-4 max-w-2xl">
          <h1 className="font-display text-5xl font-bold leading-none tracking-tight sm:text-6xl">Have you seen them?</h1>
          <p className="mt-3 text-[17px] text-ink-2">
            Look at the faces below. If you recognise someone, open their case to call the family or tell them where you saw them.
          </p>
        </header>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchBox value={q} onChange={setQ} placeholder="Search by name, place or detail" className="lg:order-2 lg:w-96" />
          <FilterPills value={filter} onChange={changeFilter} counts={persons ? counts : null} />
        </div>

        {failed && (
          <p role="alert" className="mt-6 rounded-xl bg-alert/10 px-4 py-3 text-[15px] text-alert ring-1 ring-alert/30">
            Cases could not be loaded. Check your connection and refresh the page.
          </p>
        )}

        {persons === null && !failed && (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5 min-[1700px]:grid-cols-6" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="aspect-[4/6] animate-pulse rounded-2xl bg-raised" />
            ))}
          </ul>
        )}

        {persons && shown.length > 0 && (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5 min-[1700px]:grid-cols-6">
            {shown.map((p) => (
              <PersonCard key={p.id} person={p} />
            ))}
          </ul>
        )}

        {persons && shown.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-line px-6 py-14 text-center">
            <SearchX aria-hidden="true" className="mx-auto size-10 text-ink-3" />
            <p className="mt-3 text-lg font-semibold">{persons.length === 0 ? "No cases posted yet" : "No cases match"}</p>
            <p className="mt-1 text-ink-2">
              {persons.length === 0 ? "When a family posts a case, it appears here." : "Try another name or place, or show all cases."}
            </p>
            {persons.length > 0 && (
              <Button
                variant="secondary"
                className="mt-5"
                onClick={() => {
                  setQ("");
                  changeFilter("all");
                }}
              >
                Show all cases
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
