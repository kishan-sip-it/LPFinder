"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, History } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { hasCountryCode } from "@/lib/contact";
import CameraCapture from "./CameraCapture";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { Input, Select, Textarea } from "./ui/Field";

const EMPTY = {
  fullName: "", age: "", gender: "", height: "", complexion: "", identifyingMarks: "", photoUrl: "",
  lastSeenLocation: "", lastSeenDate: "", clothingDescription: "", status: "missing", description: "",
  reporterName: "", reporterRelation: "", contactPhone: "", contactEmail: "",
};

const STEPS = [
  { title: "Who is missing", hint: "A photo and their name. Only the name is required." },
  { title: "Last seen and appearance", hint: "Where and when, and how people can recognise them." },
  { title: "How people reach you", hint: "Shown on the case so anyone who sees them can contact you." },
];

const DRAFT_KEY = "rf-draft-new";

function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

const NAME_ERROR = "Enter their full name so people can recognise the case.";

export default function PersonForm({ initial = null, personId = null }) {
  const router = useRouter();
  const { user } = useAuth();
  const isEdit = Boolean(personId);
  const [form, setForm] = useState({ ...EMPTY, ...(initial || {}) });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [restored, setRestored] = useState(false);
  const loaded = useRef(isEdit);
  const saveTimer = useRef(null);
  const submitted = useRef(false);
  const topRef = useRef(null);
  const isAdmin = user?.role === "admin";

  // New report: restore an unsaved draft, and prefill the family's own name and email.
  useEffect(() => {
    if (isEdit) return;
    let draft = null;
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
    } catch {}
    const hasDraft = draft && Object.entries(draft).some(([k, v]) => v && !["status", "reporterName", "contactEmail"].includes(k));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm((f) => ({
      ...f,
      ...(hasDraft ? draft : {}),
      reporterName: (hasDraft && draft.reporterName) || f.reporterName || user?.name || "",
      contactEmail: (hasDraft && draft.contactEmail) || f.contactEmail || user?.email || "",
    }));
    if (hasDraft) setRestored(true);
    loaded.current = true;
  }, [isEdit, user]);

  // Save the draft as the family types (new reports only).
  useEffect(() => {
    if (isEdit || !loaded.current || submitted.current) return;
    saveTimer.current = setTimeout(() => {
      if (submitted.current) return;
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      } catch {
        // Storage full (large photo): keep the text, drop the photo from the draft.
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, photoUrl: "" }));
        } catch {}
      }
    }, 400);
    return () => clearTimeout(saveTimer.current);
  }, [form, isEdit]);

  const set = (k) => (e) => {
    const v = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const goTo = (n) => {
    setStep(n);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validName = () => {
    if (form.fullName.trim()) return true;
    setErrors((x) => ({ ...x, fullName: NAME_ERROR }));
    goTo(0);
    return false;
  };

  const next = () => {
    if (step === 0 && !validName()) return;
    goTo(Math.min(step + 1, STEPS.length - 1));
  };

  const startOver = () => {
    localStorage.removeItem(DRAFT_KEY);
    setForm({ ...EMPTY, reporterName: user?.name || "", contactEmail: user?.email || "" });
    setRestored(false);
    setErrors({});
    goTo(0);
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (busy || !validName()) return;
    setFailure("");
    setBusy(true);
    try {
      const res = await fetch(isEdit ? `/api/persons/${personId}` : "/api/persons", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "The case could not be saved. Please try again.");
      if (!isEdit) {
        // Stop a pending draft save from writing the posted case back.
        submitted.current = true;
        clearTimeout(saveTimer.current);
        localStorage.removeItem(DRAFT_KEY);
      }
      router.push(`/dashboard/persons/${data.person.id}`);
      router.refresh();
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  };

  const last = step === STEPS.length - 1;

  return (
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-3xl" ref={topRef}>
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">{isEdit ? `Edit ${initial?.fullName || "case"}` : "Report someone missing"}</h1>
        <p className="mt-1 text-base text-ink-2">
          {isEdit ? "Change anything that has changed. People see your update straight away." : "Takes about two minutes. Your answers are saved on this device as you type."}
        </p>
      </header>

      {/* Progress */}
      <ol className="mb-6 grid grid-cols-3 gap-2" aria-label="Steps">
        {STEPS.map((s, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={s.title}>
              <button
                type="button"
                onClick={() => (i <= step || isEdit || form.fullName.trim() ? goTo(i) : validName())}
                aria-current={current ? "step" : undefined}
                className="w-full text-left"
              >
                <span className={`block h-1.5 rounded-full ${done || current ? "bg-brand" : "bg-line"}`} />
                <span className={`mt-2 flex items-center gap-1.5 text-sm ${current ? "font-semibold text-ink" : "text-ink-3"}`}>
                  {done && <Check aria-hidden="true" className="size-4 text-brand-soft" />}
                  <span className="hidden sm:inline">{s.title}</span>
                  <span className="sm:hidden">Step {i + 1}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {restored && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand/12 px-4 py-3 ring-1 ring-brand/30">
          <p className="flex items-center gap-2 text-base text-ink">
            <History aria-hidden="true" className="size-4 text-brand-soft" />
            We kept what you typed last time.
          </p>
          <button type="button" onClick={startOver} className="min-h-11 text-base font-semibold text-brand-soft hover:underline">
            Start over
          </button>
        </div>
      )}

      <Card className="p-5 sm:p-7">
        <p className="text-sm font-semibold text-brand-soft">Step {step + 1} of 3</p>
        <h2 className="mt-1 text-xl font-semibold">{STEPS[step].title}</h2>
        <p className="mt-1 text-base text-ink-2">{STEPS[step].hint}</p>

        <div className="mt-6">
          {step === 0 && (
            <div className="grid gap-6 md:grid-cols-[minmax(0,240px)_1fr]">
              <CameraCapture value={form.photoUrl} onChange={set("photoUrl")} />
              <div className="space-y-4">
                <Input label="Full name" value={form.fullName} onChange={set("fullName")} onBlur={() => !form.fullName.trim() && setErrors((x) => ({ ...x, fullName: NAME_ERROR }))} error={errors.fullName} autoComplete="off" maxLength={160} required />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Age" type="number" inputMode="numeric" min="0" max="120" value={form.age} onChange={set("age")} />
                  <Select label="Gender" value={form.gender} onChange={set("gender")} options={["", "Male", "Female", "Other"]} />
                </div>
                {isAdmin && isEdit && (
                  <Select
                    label="Case status"
                    value={form.status}
                    onChange={set("status")}
                    options={["missing", "investigating", "found"]}
                    labels={{ missing: "Missing", investigating: "Being investigated", found: "Found" }}
                  />
                )}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Where were they last seen?" value={form.lastSeenLocation} onChange={set("lastSeenLocation")} placeholder="Area, landmark, city" maxLength={240} />
                <Input label="Date last seen" type="date" max={today()} value={form.lastSeenDate} onChange={set("lastSeenDate")} hint="Shown as “Missing for …” on the case." />
              </div>
              <Textarea label="What were they wearing?" value={form.clothingDescription} onChange={set("clothingDescription")} placeholder="Colours, clothes, shoes, bag" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Height" value={form.height} onChange={set("height")} placeholder={"e.g. 5'6\" or 168 cm"} />
                <Input label="Complexion" value={form.complexion} onChange={set("complexion")} placeholder="e.g. Fair, wheatish, dark" />
              </div>
              <Textarea label="Marks, scars, glasses or habits" value={form.identifyingMarks} onChange={set("identifyingMarks")} placeholder="Anything that helps someone be sure it's them" />
              <Textarea label="What happened?" value={form.description} onChange={set("description")} placeholder="Where they were going, health conditions, anything helpful" rows={4} />
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Your name" value={form.reporterName} onChange={set("reporterName")} autoComplete="name" />
              <Input label="Your relation to them" value={form.reporterRelation} onChange={set("reporterRelation")} placeholder="e.g. Mother, brother, friend" />
              <Input label="Phone number" type="tel" inputMode="tel" autoComplete="tel" value={form.contactPhone} onChange={set("contactPhone")} hint={(form.contactPhone || "").trim() && !hasCountryCode(form.contactPhone) ? "Add your country code, e.g. +91, so the WhatsApp button works. Calls work either way." : "With country code, e.g. +91 98100 12345. Used for the Call and WhatsApp buttons."} />
              <Input label="Email" type="email" inputMode="email" autoComplete="email" value={form.contactEmail} onChange={set("contactEmail")} />
            </div>
          )}
        </div>

        {failure && (
          <p role="alert" className="mt-5 rounded-xl bg-alert/10 px-4 py-3 text-base text-alert ring-1 ring-alert/30">
            {failure}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          {step > 0 ? (
            <Button variant="ghost" icon={ArrowLeft} onClick={() => goTo(step - 1)}>
              Back
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
          )}
          <div className="flex flex-wrap gap-2">
            {isEdit && !last && (
              <Button variant="secondary" type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save changes"}
              </Button>
            )}
            {last ? (
              <Button key="submit" type="submit" size="lg" icon={Check} disabled={busy}>
                {busy ? "Saving…" : isEdit ? "Save changes" : "Post the case"}
              </Button>
            ) : (
              <Button key="next" size="lg" onClick={next}>
                Next
                <ArrowRight aria-hidden="true" className="size-5" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </form>
  );
}
