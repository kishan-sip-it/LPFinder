const STYLES = {
  missing: { label: "Missing", cls: "bg-alert/15 text-alert ring-alert/30", dot: "bg-alert" },
  investigating: { label: "Being investigated", cls: "bg-watch/12 text-watch ring-watch/30", dot: "bg-watch" },
  found: { label: "Found", cls: "bg-found/12 text-found ring-found/30", dot: "bg-found" },
};

export default function StatusPill({ status, className = "" }) {
  const s = STYLES[status] || STYLES.missing;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${s.cls} ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
