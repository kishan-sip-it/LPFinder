export default function Card({ as: Tag = "section", className = "", children, ...props }) {
  return (
    <Tag
      className={`rounded-2xl border border-line bg-surface/90 p-5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.8)] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardTitle({ icon: Icon, children, aside }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
        {Icon && <Icon aria-hidden="true" className="size-[18px] text-brand-soft" />}
        {children}
      </h2>
      {aside}
    </div>
  );
}
