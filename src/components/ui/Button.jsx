import Link from "next/link";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 select-none";

const VARIANTS = {
  primary: "bg-brand-strong text-white hover:bg-brand shadow-[0_10px_30px_-10px_rgba(124,58,237,0.7)]",
  secondary: "border border-line bg-raised text-ink hover:border-brand-soft/60 hover:bg-[#28234a]",
  ghost: "text-ink-2 hover:bg-raised hover:text-ink",
  danger: "border border-alert/40 text-alert hover:bg-alert/10",
};

const SIZES = {
  sm: "h-10 px-3 text-sm",
  md: "h-11 px-4 text-[15px]",
  lg: "h-12 px-5 text-base",
};

// One button for the whole app. Pass href for a link (internal paths use next/link).
export default function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  href,
  external = false,
  className = "",
  children,
  ...props
}) {
  const cls = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {Icon && <Icon aria-hidden="true" className="size-[1.15em] shrink-0" strokeWidth={2} />}
      {children}
    </>
  );

  if (href) {
    const isInternal = href.startsWith("/") && !external;
    if (isInternal) {
      return (
        <Link href={href} className={cls} {...props}>
          {content}
        </Link>
      );
    }
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={cls} {...props}>
      {content}
    </button>
  );
}
