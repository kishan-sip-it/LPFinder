// Status filter as a row of pills. counts is optional: { all, missing, investigating, found }.
const FILTERS = [
  { key: "all", label: "All" },
  { key: "missing", label: "Missing" },
  { key: "investigating", label: "Being investigated" },
  { key: "found", label: "Found" },
];

export default function FilterPills({ value, onChange, counts }) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="tablist" aria-label="Filter by status">
      {FILTERS.map((f) => {
        const active = value === f.key;
        return (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(f.key)}
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition ${
              active ? "bg-brand-strong text-white" : "border border-line bg-surface/80 text-ink-2 hover:text-ink"
            }`}
          >
            {f.label}
            {counts && (
              <span className={`rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-raised text-ink-3"}`}>
                {counts[f.key] ?? 0}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
