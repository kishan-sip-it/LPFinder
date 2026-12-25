// Tooltip for icon-only buttons: shows on hover (mouse devices) and on keyboard focus.
// The button still needs its own aria-label; this is only the visible hint.
// wrap: how the wrapper sits in the layout ("relative" in flow, or e.g. "absolute right-1 top-0").
export default function Tip({ label, children, side = "top", align = "center", wrap = "relative" }) {
  const y = side === "bottom" ? "top-full mt-2" : "bottom-full mb-2";
  const x = align === "end" ? "right-0" : "left-1/2 -translate-x-1/2";
  return (
    <span className={`group/tip inline-flex ${wrap}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-lg border border-line bg-raised px-2.5 py-1 text-xs font-semibold text-ink opacity-0 transition-opacity duration-150 ease-out group-has-[:focus-visible]/tip:opacity-100 [@media(hover:hover)]:group-hover/tip:opacity-100 ${x} ${y}`}
      >
        {label}
      </span>
    </span>
  );
}
