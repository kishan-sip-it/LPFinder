"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Camera, Eye, EyeOff, PlayCircle, Share2, ShieldCheck } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { safeNext } from "@/lib/redirect";
import BrandMark from "./ui/BrandMark";
import Button from "./ui/Button";
import { Input } from "./ui/Field";
import Tip from "./ui/Tip";

const POINTS = [
  { icon: Camera, text: "Add a photo straight from your phone camera." },
  { icon: Share2, text: "Share the case or print a poster in one tap." },
  { icon: ShieldCheck, text: "Your contact details are shown only on your case." },
];

export default function HomeClient() {
  const { user, loading, login, register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "register" ? "register" : "login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const next = safeNext(params.get("next"));

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [user, loading, router, next]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      router.replace(next);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const useDemo = async () => {
    setError("");
    setSeeding(true);
    try {
      await fetch("/api/seed", { method: "POST" });
      await login("demo@findlost.app", "demo1234");
      router.replace("/dashboard");
    } catch (err) {
      setError(err.message || "The demo account could not be opened. Please try again.");
    } finally {
      setSeeding(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <main id="main" className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Story panel (laptop and up) */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-line/60 bg-[linear-gradient(150deg,#2a1d6b_0%,#3b1f7a_45%,#5b2a8c_100%)] p-12 lg:flex xl:p-16">
        <div aria-hidden="true" className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <BrandMark />

        <div className="relative max-w-lg">
          <h1 className="font-display text-6xl font-bold leading-[0.95] tracking-tight text-white xl:text-7xl">
            Every hour counts. Get their face seen.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
            Post a missing-person case in a few minutes. Anyone who sees it can call you, share it, or tell
            you where they saw them.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/90">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/12 ring-1 ring-white/15">
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-end justify-between">
          <p className="max-w-xs text-sm text-white/70">Free for every family. No adverts, ever.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/detective/front.webp"
            alt=""
            aria-hidden="true"
            width="438"
            height="520"
            className="-mb-12 w-32 drop-shadow-[0_12px_24px_rgba(10,4,30,0.6)] xl:w-36"
          />
        </div>
      </section>

      {/* Sign in / create account */}
      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandMark />
          </div>

          <div className="rounded-3xl border border-line bg-surface/90 p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight">{isLogin ? "Sign in" : "Create your account"}</h2>
            <p className="mt-1 text-base text-ink-2">
              {isLogin
                ? "See your cases and any sightings people have sent."
                : "You need an account to post a case, so only you can change it."}
            </p>

            {error && (
              <div role="alert" className="mt-5 rounded-xl bg-alert/10 px-4 py-3 text-sm text-alert ring-1 ring-alert/30">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4">
              {!isLogin && (
                <Input
                  label="Your name"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              )}
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  hint={isLogin ? undefined : "8 characters or more."}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="pr-12"
                  required
                />
                <Tip label={showPassword ? "Hide password" : "Show password"} wrap="absolute right-1 top-[30px]">
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="grid size-11 place-items-center rounded-lg text-ink-3 hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </Tip>
              </div>

              <Button type="submit" size="lg" disabled={busy} className="w-full">
                {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-ink-3">
              <span className="h-px flex-1 bg-line" />
              or
              <span className="h-px flex-1 bg-line" />
            </div>

            <Button variant="secondary" size="lg" icon={PlayCircle} onClick={useDemo} disabled={seeding} className="w-full">
              {seeding ? "Opening the demo…" : "Try the demo account"}
            </Button>

            <p className="mt-6 text-center text-base text-ink-2">
              {isLogin ? "First time here?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(isLogin ? "register" : "login");
                  setError("");
                }}
                className="font-semibold text-brand-soft underline-offset-4 hover:underline"
              >
                {isLogin ? "Create an account" : "Sign in"}
              </button>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
