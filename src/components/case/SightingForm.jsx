"use client";

import { useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import Button from "../ui/Button";
import Card, { CardTitle } from "../ui/Card";
import { Input, Textarea } from "../ui/Field";

function nowLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

const EMPTY = { seenAt: "", location: "", details: "", reporterName: "", reporterContact: "" };

// Anyone can tell the family where they saw this person. No account needed.
export default function SightingForm({ person, className = "" }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, seenAt: nowLocal() }));
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const firstName = person.fullName.split(" ")[0];

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const RULES = {
    location: (v) => (v.trim().length < 3 ? "Tell us where you saw them." : undefined),
    details: (v) => (v.trim().length < 5 ? "Tell us a little about what you saw." : undefined),
  };
  // Check a required field when the user leaves it; typing clears the error (see set).
  const blur = (k) => () => {
    const msg = RULES[k](form[k]);
    if (msg) setErrors((x) => ({ ...x, [k]: msg }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const next = {};
    for (const k of Object.keys(RULES)) {
      const msg = RULES[k](form[k]);
      if (msg) next[k] = msg;
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    setFailure("");
    try {
      const res = await fetch(`/api/public/persons/${person.id}/sightings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Your sighting could not be sent. Please try again.");
      setSent(true);
    } catch (err) {
      setFailure(err.message);
    } finally {
      setSending(false);
    }
  };

  if (person.status === "found") return null;

  if (sent) {
    return (
      <Card className={className}>
        <div className="flex gap-3">
          <CircleCheck aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-found" />
          <div>
            <h2 className="text-lg font-semibold">Thank you. The family can now see your sighting.</h2>
            <p className="mt-1 text-base text-ink-2">
              If you left your contact, they may call you. If {firstName} is in danger right now, call the police.
            </p>
            <button
              type="button"
              onClick={() => {
                setForm({ ...EMPTY, seenAt: nowLocal() });
                setSent(false);
              }}
              className="mt-3 text-base font-semibold text-brand-soft underline-offset-4 hover:underline"
            >
              Send another sighting
            </button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={className} id="sighting">
      <CardTitle>Have you seen {firstName}?</CardTitle>
      <p className="-mt-2 mb-4 text-base text-ink-2">
        Tell the family where and when. You don&apos;t need an account.
      </p>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-1">
          <Input label="When did you see them?" type="datetime-local" value={form.seenAt} onChange={set("seenAt")} max={nowLocal()} />
          <Input
            label="Where did you see them?"
            value={form.location}
            onChange={set("location")}
            onBlur={blur("location")}
            error={errors.location}
            placeholder="Street, landmark, bus stop…"
            maxLength={240}
            required
          />
        </div>
        <Textarea
          label="What did you see?"
          value={form.details}
          onChange={set("details")}
          onBlur={blur("details")}
          error={errors.details}
          hint="What they wore, who they were with, which way they went."
          maxLength={2000}
          rows={3}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-1">
          <Input label="Your name (optional)" autoComplete="name" value={form.reporterName} onChange={set("reporterName")} maxLength={160} />
          <Input
            label="Your phone or email (optional)"
            autoComplete="tel"
            value={form.reporterContact}
            onChange={set("reporterContact")}
            hint="Only the family and the site's administrators see this, so they can call you back. It is never shown publicly."
            maxLength={255}
          />
        </div>
        {failure && (
          <p role="alert" className="rounded-xl bg-alert/10 px-4 py-3 text-sm text-alert ring-1 ring-alert/30">
            {failure}
          </p>
        )}
        <p className="text-sm text-ink-3">If the person is in danger right now, call your local emergency number first.</p>
        <Button type="submit" icon={Send} size="lg" disabled={sending} className="w-full">
          {sending ? "Sending…" : "Send to the family"}
        </Button>
      </form>
    </Card>
  );
}
