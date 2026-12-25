"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, SearchX } from "lucide-react";
import CaseRow from "./case/CaseRow";
import Button from "./ui/Button";
import FilterPills from "./ui/FilterPills";
import SearchBox from "./ui/SearchBox";

// Every case this family has posted, searchable and filterable.
export default function PersonsList({ title = "My cases", description = "Every case you have posted." }) {
  const [persons, setPersons] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");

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
    return (persons || []).filter(
      (p) =>
        (filter === "all" || p.status === filter) &&
        (!needle || p.fullName.toLowerCase().includes(needle) || (p.lastSeenLocation || "").toLowerCase().includes(needle))
    );
  }, [persons, filter, q]);

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-[16px] text-ink-2">{description}</p>
        </div>
        <Button href="/dashboard/persons/new" icon={Plus} className="hidden sm:inline-flex">
          Report someone missing
        </Button>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills value={filter} onChange={setFilter} counts={persons ? counts : null} />
        <SearchBox value={q} onChange={setQ} placeholder="Search by name or place" className="lg:w-80" />
      </div>

      {failed && (
        <p role="alert" className="rounded-xl bg-alert/10 px-4 py-3 text-[15px] text-alert ring-1 ring-alert/30">
          Your cases could not be loaded. Check your connection and refresh the page.
        </p>
      )}

      {persons === null && !failed && (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-raised" />
          ))}
        </div>
      )}

      {persons && shown.length > 0 && (
        <ul className="space-y-3 @container">
          {shown.map((p) => (
            <CaseRow key={p.id} person={p} />
          ))}
        </ul>
      )}

      {persons && shown.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line px-6 py-12 text-center">
          <SearchX aria-hidden="true" className="mx-auto size-10 text-ink-3" />
          {persons.length === 0 ? (
            <>
              <p className="mt-3 text-lg font-semibold">You haven&apos;t posted a case yet</p>
              <Button href="/dashboard/persons/new" icon={Plus} className="mt-5">
                Report someone missing
              </Button>
            </>
          ) : (
            <>
              <p className="mt-3 text-lg font-semibold">No cases match</p>
              <p className="mt-1 text-ink-2">Try another name or place, or show all cases.</p>
              <Button
                variant="secondary"
                className="mt-5"
                onClick={() => {
                  setQ("");
                  setFilter("all");
                }}
              >
                Show all cases
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
