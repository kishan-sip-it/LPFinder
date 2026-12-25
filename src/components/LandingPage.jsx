"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Megaphone, Printer, Search, ShieldCheck, UserPlus } from "lucide-react";
import PersonPhoto from "./ui/PersonPhoto";
import { missingLabel } from "@/lib/time";

export default function LandingPage() {
  const [missing, setMissing] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/persons?status=missing")
      .then((r) => (r.ok ? r.json() : { persons: [] }))
      .then((d) => alive && setMissing(d.persons || []))
      .catch(() => alive && setMissing([]));
    return () => {
      alive = false;
    };
  }, []);

  const count = missing?.length ?? 0;

  return (
    <main className="rf-landing">
      <div className="rf-glow rf-glow-left" />
      <div className="rf-glow rf-glow-right" />

      <div className="rf-shell">
        <header className="rf-header">
          <Link href="/" className="rf-brand" aria-label="ReuniteFind home">
            <span className="rf-brand-icon">
              <Compass aria-hidden="true" size={24} strokeWidth={2} />
            </span>
            <strong>ReuniteFind</strong>
          </Link>

          <Link href="/login" className="rf-signin">
            Sign in
          </Link>
        </header>

        {/* STAGE */}
        <div className="rf-stage">
          {/* =========================
              DETECTIVE — BEHIND CARD
             ========================= */}
          <div className="rf-detective" aria-hidden="true">
            <div className="rf-det">
              <img className="rf-det-img rf-det-front" src="/detective/front.webp" alt="" width="438" height="520" />
              <img className="rf-det-img rf-det-right" src="/detective/glance-right.webp" alt="" width="438" height="520" />
              <img className="rf-det-img rf-det-left" src="/detective/glance-left.webp" alt="" width="438" height="520" />
            </div>
          </div>

          {/* =========================
              ACTUAL CONTENT CARD
             ========================= */}
          <section className="rf-card">
            <div className="rf-content">
              <div className="rf-left">
                <Link href="/browse?status=missing" className="rf-kicker">
                  <span className="rf-kicker-dot" aria-hidden="true" />
                  {missing === null
                    ? "Loading open cases…"
                    : count === 1
                      ? "1 person is still missing. Have you seen them?"
                      : `${count} people are still missing. Have you seen them?`}
                </Link>

                <h1>
                  Find the missing piece.
                  <span>Bring someone home.</span>
                </h1>

                <p className="rf-description">
                  Families post a missing person here in a few minutes. Anyone who
                  recognises them can call the family, share the case, or send a
                  sighting.
                </p>

                <div className="rf-info-grid">
                  <InfoCard
                    icon={Megaphone}
                    title="Post a case"
                    text="Photo, last seen place and how to reach you."
                  />

                  <InfoCard
                    icon={Printer}
                    title="Spread the word"
                    text="Share on WhatsApp or print a poster."
                  />

                  <InfoCard
                    icon={Search}
                    title="Get sightings"
                    text="People tell you where they saw them."
                  />
                </div>
              </div>

              <div className="rf-actions">
                <h2>How can we help today?</h2>

                <p>Pick the one that fits you.</p>

                <div className="rf-buttons">
                  <Link
                    href="/login?mode=register&next=/dashboard/persons/new"
                    className="rf-button rf-report"
                  >
                    <UserPlus aria-hidden="true" className="rf-button-icon" />
                    <div>
                      <strong>Report a missing person</strong>
                      <small>Someone you know is missing.</small>
                    </div>

                    <ArrowRight aria-hidden="true" className="rf-button-arrow" />
                  </Link>

                  <Link
                    href="/browse"
                    className="rf-button rf-find"
                  >
                    <Search aria-hidden="true" className="rf-button-icon" />
                    <div>
                      <strong>Help find someone</strong>
                      <small>Look at open cases near you.</small>
                    </div>

                    <ArrowRight aria-hidden="true" className="rf-button-arrow" />
                  </Link>
                </div>

                <div className="rf-security">
                  <ShieldCheck aria-hidden="true" size={18} />

                  <p>
                    Anyone can view a case and send a sighting. Only the
                    family who posted it can change it.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {missing && missing.length > 0 && (
          <section className="rf-faces" aria-labelledby="rf-faces-title">
            <div className="rf-faces-head">
              <h2 id="rf-faces-title">Still missing</h2>
              <Link href="/browse?status=missing">See all cases</Link>
            </div>
            <ul>
              {missing.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <Link href={`/browse/${p.id}`} className="rf-face">
                    <PersonPhoto person={p} className="rf-face-photo" rounded="rounded-xl" size="sm" />
                    <span className="rf-face-text">
                      <strong>{p.fullName}</strong>
                      <small>{missingLabel(p.lastSeenDate)}</small>
                      {p.lastSeenLocation && <small>{p.lastSeenLocation}</small>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer>Free for every family. No adverts, ever.</footer>
      </div>

      <style jsx global>{`
        .rf-landing {
          min-height: 100vh;
          position: relative;
          isolation: isolate;
          overflow: hidden;

          background:
            radial-gradient(
              circle at 8% 10%,
              rgba(79, 70, 229, 0.3),
              transparent 30%
            ),
            radial-gradient(
              circle at 92% 10%,
              rgba(168, 85, 247, 0.25),
              transparent 30%
            ),
            radial-gradient(
              circle at 80% 90%,
              rgba(236, 72, 153, 0.16),
              transparent 28%
            ),
            linear-gradient(
              135deg,
              #030305 0%,
              #0a0c1e 34%,
              #211039 68%,
              #060509 100%
            );

          color: white;
        }

        .rf-shell {
          width: min(1240px, calc(100% - 40px));
          min-height: 100vh;
          margin: auto;

          display: flex;
          flex-direction: column;
          justify-content: center;

          padding: 35px 0;
        }

        .rf-header {
          position: relative;
          z-index: 20;

          display: flex;
          align-items: center;
          justify-content: space-between;

          margin-bottom: 20px;
        }

        .rf-brand {
          display: flex;
          align-items: center;
          gap: 12px;

          color: white;
          text-decoration: none;
        }

        .rf-brand-icon {
          width: 46px;
          height: 46px;

          display: grid;
          place-items: center;

          border-radius: 15px;

          background:
            linear-gradient(
              135deg,
              #4f46e5,
              #7c3aed,
              #c084fc
            );

          box-shadow:
            0 10px 30px rgba(124, 58, 237, 0.35);
        }

        .rf-brand strong {
          display: block;
          font-size: 18px;
        }


        .rf-signin {
          display: inline-flex;
          align-items: center;
          min-height: 44px;
          padding: 0 20px;

          border: 1px solid rgba(196, 181, 253, 0.2);
          border-radius: 999px;

          background: rgba(255, 255, 255, 0.04);

          color: #ddd6fe;
          text-decoration: none;

          font-size: 15px;
          font-weight: 700;
        }

        .rf-signin:hover {
          background: rgba(255, 255, 255, 0.09);
        }

        /* =========================
           STAGE
           ========================= */

        .rf-stage {
          position: relative;
          isolation: isolate;
          overflow: visible;
          margin-top: 36px; /* room for the detective to peek over the card */
        }

        /* =========================
           CARD
           ========================= */

        .rf-card {
          position: relative;
          z-index: 5;

          padding: 48px;

          border: 1px solid rgba(167, 139, 250, 0.22);
          border-radius: 32px;

          background:
            linear-gradient(
              145deg,
              rgba(20, 20, 38, 0.94),
              rgba(7, 7, 14, 0.97)
            );

          box-shadow:
            0 35px 90px rgba(0, 0, 0, 0.55),
            inset 0 1px 0 rgba(255, 255, 255, 0.06);

          backdrop-filter: blur(18px);
        }

        .rf-content {
          position: relative;
          z-index: 6;

          display: grid;
          grid-template-columns: 1.05fr 0.95fr;

          gap: 55px;

          align-items: center;
        }

        .rf-left {
          padding-top: 28px;
        }

        .rf-kicker {
          display: inline-flex;
          align-items: center;
          gap: 9px;

          min-height: 36px;
          padding: 6px 14px;

          border: 1px solid rgba(251, 113, 133, 0.3);
          border-radius: 999px;

          background: rgba(190, 18, 60, 0.16);

          color: #ffe4e8;
          text-decoration: none;

          font-size: 14px;
          font-weight: 600;
        }

        .rf-kicker:hover {
          background: rgba(190, 18, 60, 0.26);
        }

        .rf-kicker-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #fb7185;
          box-shadow: 0 0 0 4px rgba(251, 113, 133, 0.2);
        }

        .rf-left h1 {
          margin: 18px 0 0;

          font-size: clamp(42px, 5vw, 68px);
          line-height: 0.96;
          letter-spacing: -0.055em;

          color: white;
        }

        .rf-left h1 span {
          display: block;

          background:
            linear-gradient(
              90deg,
              #a5b4fc,
              #c4b5fd,
              #f0abfc
            );

          -webkit-background-clip: text;
          background-clip: text;

          color: transparent;
        }

        .rf-description {
          max-width: 590px;

          margin-top: 22px;

          color: #c3c0dc;

          font-size: 17px;
          line-height: 1.7;
        }

        .rf-info-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);

          gap: 10px;

          margin-top: 28px;
        }

        .rf-info {
          padding: 15px;

          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;

          background: rgba(255, 255, 255, 0.035);
        }

        .rf-info-icon {
          display: block;
          margin-bottom: 10px;
          color: #c4b5fd;
        }

        .rf-info strong {
          display: block;

          color: #f1eeff;
          font-size: 15px;
        }

        .rf-info p {
          margin: 5px 0 0;

          color: #a7a3c6;

          font-size: 13.5px;
          line-height: 1.5;
        }

        /* ACTION CARD */

        .rf-actions {
          padding: 25px;

          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 25px;

          background:
            linear-gradient(
              145deg,
              rgba(255, 255, 255, 0.055),
              rgba(255, 255, 255, 0.02)
            );

          box-shadow:
            0 20px 50px rgba(0, 0, 0, 0.3);
        }

        .rf-actions h2 {
          margin: 8px 0 0;

          color: white;

          font-size: 26px;
          font-weight: 800;
        }

        .rf-actions > p {
          margin-top: 7px;

          color: #b3afcf;

          font-size: 15px;
          line-height: 1.6;
        }

        .rf-buttons {
          display: flex;
          flex-direction: column;

          gap: 11px;

          margin-top: 24px;
        }

        .rf-button {
          display: flex;
          align-items: center;
          gap: 14px;

          padding: 18px;

          border-radius: 17px;

          color: white;
          text-decoration: none;

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .rf-button:hover {
          transform: translateY(-2px);
        }

        .rf-button > div {
          flex: 1;
        }

        .rf-button strong {
          display: block;

          font-size: 17px;
        }

        .rf-button small {
          display: block;

          margin-top: 4px;

          color: rgba(255, 255, 255, 0.78);
          font-size: 14px;
        }

        .rf-button-icon {
          flex-shrink: 0;
          width: 24px;
          height: 24px;
        }

        .rf-button-arrow {
          flex-shrink: 0;
          width: 22px;
          height: 22px;
          transition: transform 0.16s ease;
        }

        .rf-button:hover .rf-button-arrow {
          transform: translateX(3px);
        }

        .rf-report {
          border: 1px solid rgba(196, 181, 253, 0.3);

          background:
            linear-gradient(
              110deg,
              rgba(79, 70, 229, 0.9),
              rgba(124, 58, 237, 0.9),
              rgba(168, 85, 247, 0.85)
            );

          box-shadow:
            0 12px 30px rgba(79, 70, 229, 0.22);
        }

        .rf-find {
          border: 1px solid rgba(232, 121, 249, 0.2);

          background:
            linear-gradient(
              110deg,
              rgba(8, 8, 18, 0.95),
              rgba(55, 20, 70, 0.72)
            );
        }

        .rf-security {
          display: flex;
          gap: 10px;

          margin-top: 15px;
          padding: 12px;

          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 15px;

          background: rgba(0, 0, 0, 0.18);
        }

        .rf-security svg {
          flex-shrink: 0;
          margin-top: 1px;
          color: #a78bfa;
        }

        .rf-security p {
          margin: 0;

          color: #a39fc2;

          font-size: 13.5px;
          line-height: 1.55;
        }

        /* =========================
           STILL MISSING (faces strip)
           ========================= */

        .rf-faces {
          margin-top: 28px;
        }

        .rf-faces-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 14px;
        }

        .rf-faces-head h2 {
          margin: 0;
          font-family: var(--font-display);
          font-size: 30px;
          font-weight: 700;
          letter-spacing: 0.01em;
          color: #fff;
        }

        .rf-faces-head a {
          color: #c4b5fd;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
        }

        .rf-faces-head a:hover {
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .rf-faces ul {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .rf-face {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px;
          border: 1px solid rgba(167, 139, 250, 0.18);
          border-radius: 18px;
          background: rgba(18, 16, 34, 0.86);
          color: #fff;
          text-decoration: none;
          transition: border-color 0.16s ease, background 0.16s ease;
        }

        .rf-face:hover {
          border-color: rgba(196, 181, 253, 0.5);
          background: rgba(30, 26, 56, 0.92);
        }

        .rf-face-photo {
          width: 64px;
          height: 76px;
          flex-shrink: 0;
        }

        .rf-face-text {
          min-width: 0;
        }

        .rf-face-text strong {
          display: block;
          overflow: hidden;
          font-size: 16px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .rf-face-text small {
          display: block;
          overflow: hidden;
          margin-top: 3px;
          color: #b3afcf;
          font-size: 13.5px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .rf-face-text small:first-of-type {
          color: #fda4af;
          font-weight: 600;
        }

        /* =========================================================
           DETECTIVE — 3D kid detective peeking over the card's top edge
           One 18s cycle, three peeks (centre, right, left). Each peek:
           rise with a small bounce -> glance one way with a head tilt ->
           glance the other way -> back to centre -> sink behind the card.
           ========================================================= */

        .rf-detective {
          position: absolute;
          z-index: 2;
          top: 0;
          left: 0;
          right: 0;
          height: 0;
          pointer-events: none;
        }

        .rf-det {
          --det-w: clamp(84px, 7.6vw, 112px);
          position: absolute;
          bottom: -6px;
          left: 50%;
          width: var(--det-w);
          aspect-ratio: 438 / 520;
          margin-left: calc(var(--det-w) / -2);
          transform-origin: 50% 100%;
          transform: translateY(105%);
          animation:
            rf-det-peek 18s cubic-bezier(0.45, 0, 0.25, 1) infinite,
            rf-det-spot 18s steps(1, end) infinite;
          will-change: transform;
        }

        /* soft violet glow behind him, so he reads as lit by the page */
        .rf-det::before {
          content: "";
          position: absolute;
          left: -45%;
          right: -45%;
          top: -20%;
          bottom: -10%;
          z-index: -1;
          border-radius: 50%;
          background: radial-gradient(
            closest-side,
            rgba(167, 139, 250, 0.38),
            rgba(139, 92, 246, 0.16) 55%,
            rgba(139, 92, 246, 0) 100%
          );
          filter: blur(6px);
        }

        .rf-det-img {
          position: absolute;
          inset: 0;
          filter: drop-shadow(0 8px 14px rgba(12, 6, 36, 0.55));
          width: 100%;
          height: 100%;
          object-fit: contain;
          user-select: none;
          -webkit-user-drag: none;
        }

        .rf-det-right,
        .rf-det-left {
          opacity: 0;
        }

        .rf-det-front { animation: rf-det-front 6s linear infinite; }
        .rf-det-right { animation: rf-det-right 6s linear infinite; }
        .rf-det-left { animation: rf-det-left 6s linear infinite; }

        /* where each peek happens (changes only while hidden) */
        @keyframes rf-det-spot {
          0% { left: 50%; }
          33.333% { left: 74%; }
          66.666% { left: 26%; }
        }

        /* rise, settle, tilt with the glances, sink — repeated 3 times */
        @keyframes rf-det-peek {
          0%, 2% { transform: translateY(105%) rotate(0deg); }
          6% { transform: translateY(-4%) rotate(0deg); }
          7.5% { transform: translateY(1%) rotate(0deg); }
          9% { transform: translateY(0) rotate(0deg); }
          12%, 15% { transform: translateY(0) rotate(3deg); }
          18%, 21% { transform: translateY(0) rotate(-3deg); }
          24%, 26% { transform: translateY(0) rotate(0deg); }
          30.5%, 35.333% { transform: translateY(105%) rotate(0deg); }

          39.333% { transform: translateY(-4%) rotate(0deg); }
          40.833% { transform: translateY(1%) rotate(0deg); }
          42.333% { transform: translateY(0) rotate(0deg); }
          45.333%, 48.333% { transform: translateY(0) rotate(3deg); }
          51.333%, 54.333% { transform: translateY(0) rotate(-3deg); }
          57.333%, 59.333% { transform: translateY(0) rotate(0deg); }
          63.833%, 68.666% { transform: translateY(105%) rotate(0deg); }

          72.666% { transform: translateY(-4%) rotate(0deg); }
          74.166% { transform: translateY(1%) rotate(0deg); }
          75.666% { transform: translateY(0) rotate(0deg); }
          78.666%, 81.666% { transform: translateY(0) rotate(3deg); }
          84.666%, 87.666% { transform: translateY(0) rotate(-3deg); }
          90.666%, 92.666% { transform: translateY(0) rotate(0deg); }
          97.166%, 100% { transform: translateY(105%) rotate(0deg); }
        }

        /* glances: same 6s rhythm as one peek (cross-fade between poses) */
        @keyframes rf-det-front {
          0%, 33%, 68%, 100% { opacity: 1; }
          37%, 64% { opacity: 0; }
        }
        @keyframes rf-det-right {
          0%, 33%, 47%, 100% { opacity: 0; }
          37%, 44% { opacity: 1; }
        }
        @keyframes rf-det-left {
          0%, 47%, 68%, 100% { opacity: 0; }
          51%, 64% { opacity: 1; }
        }

        .rf-glow {
          position: absolute;

          z-index: -1;

          width: 350px;
          height: 350px;

          border-radius: 50%;

          filter: blur(90px);

          pointer-events: none;
        }

        .rf-glow-left {
          left: -150px;
          top: 20%;

          background: rgba(79, 70, 229, 0.2);
        }

        .rf-glow-right {
          right: -160px;
          bottom: 5%;

          background: rgba(192, 132, 252, 0.16);
        }

        footer {
          margin-top: 22px;

          text-align: center;

          color: #8d89ad;

          font-size: 14px;
        }

        @media (max-width: 1100px) {
          .rf-faces ul {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 900px) {
          .rf-card {
            padding: 28px;
          }

          .rf-content {
            grid-template-columns: 1fr;
            gap: 35px;
          }
        }

        @media (max-width: 600px) {
          .rf-shell {
            width: min(100% - 24px, 1180px);
          }

          .rf-card {
            padding: 20px;
            border-radius: 24px;
          }

          .rf-left h1 {
            font-size: 42px;
          }

          .rf-info-grid {
            grid-template-columns: 1fr;
          }

          .rf-faces ul {
            grid-template-columns: 1fr;
          }

          .rf-stage {
            margin-top: 52px;
          }

          .rf-det {
            --det-w: 64px;
            left: 50%;
            animation: rf-det-peek 18s cubic-bezier(0.45, 0, 0.25, 1) infinite;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rf-det,
          .rf-det-img {
            animation: none !important;
          }
          .rf-det {
            transform: translateY(0);
          }
        }
      `}</style>
    </main>
  );
}

function InfoCard({ icon: Icon, title, text }) {
  return (
    <div className="rf-info">
      <Icon aria-hidden="true" size={20} className="rf-info-icon" />
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}