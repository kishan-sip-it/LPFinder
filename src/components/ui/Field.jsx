import { useId } from "react";

const CONTROL =
  "w-full rounded-xl border border-line bg-night/70 px-3.5 text-base text-ink outline-none transition placeholder:text-ink-3/80 focus:border-brand focus:ring-4 focus:ring-brand/20 aria-[invalid=true]:border-alert";

function Wrap({ id, label, hint, error, children }) {
  return (
    <div className="block">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="mt-1.5 text-sm text-alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="mt-1.5 text-xs text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ label, hint, error, className = "", ...props }) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={`${CONTROL} h-12 ${className}`}
        {...props}
      />
    </Wrap>
  );
}

export function Textarea({ label, hint, error, rows = 3, className = "", ...props }) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={`${CONTROL} py-3 leading-relaxed ${className}`}
        {...props}
      />
    </Wrap>
  );
}

export function Select({ label, hint, error, options, labels = {}, placeholder = "Choose…", className = "", ...props }) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <select id={id} className={`${CONTROL} h-12 ${className}`} {...props}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o === "" ? placeholder : labels[o] || o}
          </option>
        ))}
      </select>
    </Wrap>
  );
}
