import { Check, LucideIcon } from "lucide-react";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_1px_0_rgb(48_36_32/0.04),0_8px_24px_-12px_rgb(48_36_32/0.12)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

/** Small label used above headings, in sentence case: "Election · live" */
export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

/**
 * A status as quiet text: a coloured dot that carries the meaning, the word
 * next to it in a toned-down shade. No pill, no caps, nothing that pulses.
 */
export function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "green" | "yellow" | "red" | "dark" | "accent";
}) {
  const tones = {
    default: "text-slate-600",
    green: "text-emerald-700",
    yellow: "text-amber-700",
    red: "text-rose-700",
    accent: "text-accent",
    dark: "text-slate-950",
  };
  const dots = {
    default: "bg-slate-400",
    green: "bg-emerald-500",
    yellow: "bg-amber-500",
    red: "bg-rose-500",
    accent: "bg-accent",
    dark: "bg-slate-950",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium ${tones[tone]}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dots[tone]}`} />
      {children}
    </span>
  );
}

/** A figure with its label. The number carries it, nothing decorates it. */
export function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">{label}</p>
        <Icon aria-hidden className="h-4 w-4 text-slate-400" />
      </div>
      <p className="mt-2 font-display text-3xl font-medium leading-none tabular-nums text-slate-950">
        {value}
      </p>
    </Card>
  );
}

export function Button({
  children,
  variant = "dark",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "dark" | "light" | "outline" | "danger" | "accent";
}) {
  const styles =
    variant === "dark"
      ? "bg-accent text-cream hover:bg-wine-deep"
      : variant === "accent"
        ? "bg-accent text-cream hover:bg-wine-deep"
        : variant === "outline"
          ? "border border-slate-300 bg-white text-slate-900 hover:border-slate-950"
          : variant === "danger"
            ? "bg-red-600 text-white hover:bg-red-700"
            : "bg-slate-100 text-slate-900 hover:bg-slate-200";
  return (
    <button
      className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * The oval you fill in on a paper ballot. Purely visual — put it inside the
 * clickable row and drive it with `checked`.
 */
export function BallotBubble({
  checked,
  className = "",
}: {
  checked: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
        checked
          ? "border-accent bg-accent text-white"
          : "border-slate-400 bg-white text-transparent group-hover:border-slate-950"
      } ${className}`}
    >
      {checked ? (
        <Check key="on" className="bubble-pop h-4 w-4" strokeWidth={3.2} />
      ) : null}
    </span>
  );
}

export function Input({
  label,
  name,
  type = "text",
  placeholder,
  defaultValue,
  errors,
  ref,
  onBlur,
  onChange,
  describedBy,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  errors?: string[];
  ref?: React.Ref<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  describedBy?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="eyebrow mb-1.5 block">{label}</span>
      <input
        // Remount when the server hands back the typed value, so it is shown
        // again after a failed submit instead of being wiped by the form reset.
        key={defaultValue ?? ""}
        ref={ref}
        name={name}
        id={name}
        type={type}
        placeholder={placeholder}
        defaultValue={defaultValue}
        onBlur={onBlur}
        onChange={onChange}
        aria-describedby={describedBy}
        autoComplete={autoComplete}
        className={`w-full rounded-2xl border bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
          errors?.[0]
            ? "border-red-500 focus:ring-red-500/15"
            : "border-slate-300 focus:border-accent focus:ring-accent/15"
        }`}
      />
      {errors?.[0] ? (
        <span className="mt-1 block text-sm text-red-500">{errors[0]}</span>
      ) : null}
    </label>
  );
}
