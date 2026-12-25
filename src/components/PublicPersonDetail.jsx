"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, SearchX } from "lucide-react";
import PublicHeader from "./PublicHeader";
import CaseView from "./case/CaseView";
import Button from "./ui/Button";

export default function PublicPersonDetail({ id }) {
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/public/persons/${id}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "This case could not be loaded.");
        return data;
      })
      .then((data) => setPerson(data.person))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main id="main" className="px-4 pb-16 sm:px-6 lg:px-10">
        {loading && (
          <div className="mx-auto grid max-w-[1480px] gap-6 lg:grid-cols-[380px_1fr]" aria-busy="true">
            <div className="aspect-[4/5] animate-pulse rounded-3xl bg-raised" />
            <div className="space-y-4">
              <div className="h-14 w-2/3 animate-pulse rounded-xl bg-raised" />
              <div className="h-14 animate-pulse rounded-xl bg-raised" />
              <div className="h-40 animate-pulse rounded-2xl bg-raised" />
            </div>
          </div>
        )}

        {!loading && (error || !person) && (
          <div className="mx-auto max-w-md py-20 text-center">
            <SearchX aria-hidden="true" className="mx-auto size-12 text-ink-3" />
            <h1 className="mt-4 text-2xl font-bold">We couldn&apos;t find this case</h1>
            <p className="mt-2 text-ink-2">It may have been removed by the family, or the link is wrong.</p>
            <Button href="/browse" icon={ArrowLeft} className="mt-6">
              See all cases
            </Button>
          </div>
        )}

        {!loading && person && (
          <CaseView
            person={person}
            top={
              <Link
                href="/browse"
                className="mb-5 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-brand-soft hover:text-white"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                All cases
              </Link>
            }
          />
        )}
      </main>
    </div>
  );
}
