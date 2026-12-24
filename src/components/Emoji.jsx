"use client";

import { useState } from "react";

// Renders an emoji as Apple's artwork so it looks the same on every device.
// Falls back to the plain character if the image can't load.
const CDN = "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/";

function codepoints(e) {
  return Array.from(e)
    .map((c) => c.codePointAt(0).toString(16))
    .join("-");
}

export default function Emoji({ e, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (!e) return null;
  if (failed) return <span className={className}>{e}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${CDN}${codepoints(e)}.png`}
      alt={e}
      aria-hidden="true"
      draggable={false}
      decoding="async"
      className={`emoji ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
