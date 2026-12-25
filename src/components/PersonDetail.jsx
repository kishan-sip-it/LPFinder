"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Lock, Pencil, SearchX, Trash2 } from "lucide-react";
import { useAuth } from "./AuthProvider";
import CaseView from "./case/CaseView";
import SightingsList from "./case/SightingsList";
import Button from "./ui/Button";
import Card, { CardTitle } from "./ui/Card";
import { DEMO_EMAIL } from "@/lib/demo";

const STATUSES = [
  { key: "missing", label: "Missing" },
  { key: "investigating", label: "Being investigated" },
  { key: "found", label: "Found" },
];

function Message({ icon: Icon, title, text }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <Icon aria-hidden="true" className="mx-auto size-12 text-ink-3" />
      <h1 className="mt-4 text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-ink-2">{text}</p>
      <Button href="/my-reports" icon={ArrowLeft} className="mt-6">
        Back to my cases
      </Button>
    </div>
  );
}

// The family's own view of a case: everything the public sees, plus sightings and tools.
export default function PersonDetail({ personId }) {
  const router = useRouter();
  const { user } = useAuth();
  const [person, setPerson] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | forbidden | missing
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const dialogRef = useRef(null);

  // Delete dialog: start on the safe choice, keep Tab inside, Esc closes, focus goes back.
  useEffect(() => {
    if (!confirming) return;
    const opener = document.activeElement;
    const box = dialogRef.current;
    box?.querySelector("[data-safe]")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" && !deleting) setConfirming(false);
      if (e.key !== "Tab" || !box) return;
      const items = [...box.querySelectorAll("button:not([disabled])")];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [confirming, deleting]);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetch(`/api/persons/${personId}`, { cache: "no-store" });
      if (!active) return;
      if (res.status === 403) return setState("forbidden");
      if (!res.ok) return setState("missing");
      const data = await res.json();
      setPerson(data.person);
      setState("ready");
    })();
    return () => {
      active = false;
    };
  }, [personId]);

  useEffect(() => {
    if (state !== "ready") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("print") !== "1") return;
    url.searchParams.delete("print");
    window.history.replaceState(null, "", url);
    // Print once the poster and its photo have loaded (or after 5 s at most).
    let t;
    const started = Date.now();
    const tryPrint = () => {
      const poster = document.querySelector(".rf-poster");
      const ready = poster && [...poster.querySelectorAll("img")].every((img) => img.complete);
      if (ready || Date.now() - started > 5000) window.print();
      else t = setTimeout(tryPrint, 150);
    };
    t = setTimeout(tryPrint, 150);
    return () => clearTimeout(t);
  }, [state]);

  const isAdmin = user?.role === "admin";
  const canManage = isAdmin || (user?.role === "reporter" && person?.userId === user?.id);

  const updateStatus = async (status) => {
    if (!person || status === person.status || !isAdmin) return;
    const prev = person.status;
    setPerson((p) => ({ ...p, status }));
    setSavingStatus(true);
    try {
      const res = await fetch(`/api/persons/${personId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setPerson((p) => ({ ...p, status: prev }));
    } finally {
      setSavingStatus(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await fetch(`/api/persons/${personId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "The case could not be deleted.");
      }
      router.push("/my-reports");
      router.refresh();
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  };

  if (state === "loading") {
    return (
      <div className="mx-auto grid max-w-[1480px] gap-6 lg:grid-cols-[380px_1fr]" aria-busy="true">
        <div className="aspect-[4/5] animate-pulse rounded-3xl bg-raised" />
        <div className="space-y-4">
          <div className="h-14 w-2/3 animate-pulse rounded-xl bg-raised" />
          <div className="h-14 animate-pulse rounded-xl bg-raised" />
          <div className="h-40 animate-pulse rounded-2xl bg-raised" />
        </div>
      </div>
    );
  }
  if (state === "forbidden") {
    return <Message icon={Lock} title="This case belongs to another family" text="You can still see it, share it and send a sighting from the public page." />;
  }
  if (state === "missing" || !person) {
    return <Message icon={SearchX} title="We couldn't find this case" text="It may have been deleted, or the link is wrong." />;
  }

  const shown = { ...person, isSample: user?.email === DEMO_EMAIL && person.userId === user?.id };

  const top = (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <Link href="/my-reports" className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-brand-soft hover:text-white">
        <ArrowLeft aria-hidden="true" className="size-4" />
        My cases
      </Link>
      <div className="flex flex-wrap gap-2">
        <Button href={`/browse/${person.id}`} variant="ghost" size="sm" icon={ExternalLink}>
          Open public page
        </Button>
        {canManage && (
          <>
            <Button href={`/dashboard/persons/${person.id}/edit`} variant="secondary" size="sm" icon={Pencil}>
              Edit case
            </Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={() => setConfirming(true)}>
              Delete case
            </Button>
          </>
        )}
      </div>
    </div>
  );

  const side = (
    <>
      <SightingsList personId={person.id} />
      {isAdmin && (
        <Card>
          <CardTitle>Case status</CardTitle>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-night/60 p-1" role="radiogroup" aria-label="Case status">
            {STATUSES.map((s) => (
              <button
                key={s.key}
                type="button"
                role="radio"
                aria-checked={person.status === s.key}
                disabled={savingStatus}
                onClick={() => updateStatus(s.key)}
                className={`min-h-11 rounded-lg px-2 text-sm font-semibold transition ${
                  person.status === s.key ? "bg-raised text-ink ring-1 ring-line" : "text-ink-3 hover:text-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </Card>
      )}
    </>
  );

  return (
    <>
      <CaseView person={shown} top={top} side={side} audience="family" />

      {confirming && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="del-title">
          <div ref={dialogRef} className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl">
            <h2 id="del-title" className="text-xl font-bold">Delete {person.fullName}&apos;s case?</h2>
            <p className="mt-2 text-base text-ink-2">
              The case and every sighting sent for it will be removed for good. People with the link will no longer see it.
            </p>
            {deleteError && <p className="mt-3 text-sm text-alert">{deleteError}</p>}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" data-safe onClick={() => setConfirming(false)} disabled={deleting} className="whitespace-nowrap">
                Keep the case
              </Button>
              <Button variant="danger" icon={Trash2} onClick={remove} disabled={deleting} className="whitespace-nowrap">
                {deleting ? "Deleting…" : "Delete for good"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
