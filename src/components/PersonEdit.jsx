"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Lock, SearchX } from "lucide-react";
import Button from "./ui/Button";
import PersonForm from "./PersonForm";

export default function PersonEdit({ personId }) {
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetch(`/api/persons/${personId}`);
      if (!active) return;

      if (res.status === 403) {
        setForbidden(true);
        setLoading(false);
        return;
      }

      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const data = await res.json();
      const p = data.person;

      if (!p) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const norm = {};
      Object.keys(p).forEach((k) => {
        norm[k] = p[k] == null ? "" : p[k];
      });
      setPerson(norm);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [personId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4" aria-busy="true">
        <div className="h-9 w-64 animate-pulse rounded-xl bg-raised" />
        <div className="h-96 animate-pulse rounded-2xl bg-raised" />
      </div>
    );
  }

  if (forbidden || notFound || !person) {
    const Icon = forbidden ? Lock : SearchX;
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <Icon aria-hidden="true" className="mx-auto size-12 text-ink-3" />
        <h1 className="mt-4 text-2xl font-bold">{forbidden ? "Only the family who posted this case can edit it" : "We couldn't find this case"}</h1>
        <Button href="/my-reports" icon={ArrowLeft} className="mt-6">
          Back to my cases
        </Button>
      </div>
    );
  }

  return <PersonForm initial={person} personId={personId} />;
}
