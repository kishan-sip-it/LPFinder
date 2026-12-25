import Link from "next/link";
import { Compass } from "lucide-react";

// Logo: compass tile + name. Pass showName={false} where the name already appears nearby.
export default function BrandMark({ href = "/", showName = true, size = "md" }) {
  const tile = size === "sm" ? "size-9 rounded-xl" : "size-10 rounded-xl";
  return (
    <Link href={href} className="inline-flex items-center gap-3 rounded-xl" aria-label="ReuniteFind home">
      <span
        className={`${tile} grid place-items-center bg-gradient-to-br from-[#6d5dfc] to-[#a855f7] text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.9)] ring-1 ring-white/15`}
      >
        <Compass aria-hidden="true" className="size-[55%]" strokeWidth={2} />
      </span>
      {showName && <span className="text-lg font-bold tracking-tight text-ink">ReuniteFind</span>}
    </Link>
  );
}
