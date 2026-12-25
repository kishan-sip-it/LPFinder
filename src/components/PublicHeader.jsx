import Link from "next/link";
import BrandMark from "./ui/BrandMark";

// Header for pages anyone can open without signing in.
export default function PublicHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1760px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
      <BrandMark />
      <nav className="flex items-center gap-2" aria-label="Account">
        <Link
          href="/login?mode=register&next=/dashboard/persons/new"
          className="hidden h-11 items-center rounded-full px-4 text-[15px] font-semibold text-ink-2 hover:text-ink sm:inline-flex"
        >
          Report a missing person
        </Link>
        <Link
          href="/login"
          className="inline-flex h-11 items-center rounded-full border border-line bg-raised/60 px-5 text-[15px] font-semibold text-ink hover:border-brand-soft/60"
        >
          Sign in
        </Link>
      </nav>
    </header>
  );
}
