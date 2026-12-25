import { Search, X } from "lucide-react";

export default function SearchBox({ value, onChange, placeholder, label = "Search", className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <label className="sr-only" htmlFor="rf-search">{label}</label>
      <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
      <input
        id="rf-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-2xl border border-line bg-surface/90 pl-12 pr-12 text-base text-ink outline-none placeholder:text-ink-3/80 focus:border-brand focus:ring-4 focus:ring-brand/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-ink-3 hover:text-ink"
        >
          <X className="size-5" />
        </button>
      )}
    </div>
  );
}
