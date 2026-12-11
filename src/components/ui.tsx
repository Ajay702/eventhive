import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AlertCircle, CheckCircle2, Info, Inbox, Loader2, TriangleAlert } from "lucide-react";

// Presentational building blocks in the shadcn/ui style (Tailwind + class-variance-authority).
// No state, so they work in both server and client components.

/** Joins class names and lets later Tailwind classes override earlier ones (tailwind-merge). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-all outline-none disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-brand-500/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 active:translate-y-px",
  {
    variants: {
      variant: {
        primary: "bg-brand-600 text-white shadow-xs hover:bg-brand-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]",
        secondary: "border border-zinc-200 bg-white text-zinc-900 shadow-xs hover:bg-zinc-50 hover:border-zinc-300",
        ghost: "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
        danger: "bg-red-600 text-white shadow-xs hover:bg-red-700",
        "danger-outline": "border border-red-200 bg-white text-red-700 shadow-xs hover:bg-red-50",
      },
      size: {
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-4 text-sm",
        lg: "h-11 px-6 text-[15px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonStyle = VariantProps<typeof buttonVariants>;

export function buttonClass(style: ButtonStyle = {}, extra?: string) {
  return cn(buttonVariants(style), extra);
}

export function Button({
  variant,
  size,
  loading,
  className,
  children,
  disabled,
  ...props
}: ComponentProps<"button"> & ButtonStyle & { loading?: boolean }) {
  return (
    <button className={buttonClass({ variant, size }, className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("animate-spin", className ?? "h-5 w-5")} aria-hidden />;
}

const inputBase =
  "w-full min-w-0 rounded-lg border bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 shadow-xs transition-[color,box-shadow,border-color] outline-none focus-visible:border-brand-500 focus-visible:ring-[3px] focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-70";
const invalidCls = (invalid?: boolean) =>
  invalid ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20" : "border-zinc-200 hover:border-zinc-300";

export function Input({ className, invalid, ...props }: ComponentProps<"input"> & { invalid?: boolean }) {
  return <input className={cn(inputBase, "h-9", invalidCls(invalid), className)} {...props} />;
}

export function Textarea({ className, invalid, ...props }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return <textarea className={cn(inputBase, "min-h-24 py-2", invalidCls(invalid), className)} {...props} />;
}

export function Select({ className, invalid, ...props }: ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <select
      className={cn(
        inputBase,
        "h-9 appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[length:16px] bg-[right_0.6rem_center] bg-no-repeat pr-9",
        invalidCls(invalid),
        className,
      )}
      {...props}
    />
  );
}

/** Label + control + hint/error, with the error linked for screen readers. */
export function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-zinc-800">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-xs text-red-600" role="alert" id={htmlFor ? `${htmlFor}-error` : undefined}>
          <AlertCircle className="size-3.5" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-xl border border-zinc-200/80 bg-white shadow-card", className)} {...props} />;
}

export function CardHeader({
  title,
  description,
  action,
  icon,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4">
      <div className="flex items-start gap-3">
        {icon && (
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 [&_svg]:size-4">
            {icon}
          </span>
        )}
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-zinc-500">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      color: {
        gray: "bg-zinc-50 text-zinc-700 ring-zinc-200",
        green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        yellow: "bg-amber-50 text-amber-800 ring-amber-600/20",
        red: "bg-red-50 text-red-700 ring-red-600/20",
        blue: "bg-brand-50 text-brand-700 ring-brand-600/20",
      },
    },
    defaultVariants: { color: "gray" },
  },
);
const dotColor = { gray: "bg-zinc-400", green: "bg-emerald-500", yellow: "bg-amber-500", red: "bg-red-500", blue: "bg-brand-500" };

export function Badge({
  color = "gray",
  dot,
  children,
  className,
}: VariantProps<typeof badgeVariants> & { dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn(badgeVariants({ color }), className)}>
      {dot && <span className={cn("size-1.5 rounded-full", dotColor[color ?? "gray"])} aria-hidden />}
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
      <div className="flex size-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500 shadow-xs [&_svg]:size-5" aria-hidden>
        {icon ?? <Inbox />}
      </div>
      <h3 className="mt-4 font-semibold tracking-tight text-zinc-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-zinc-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info" | "warning"; children: ReactNode }) {
  const tones = {
    error: { cls: "bg-red-50/70 text-red-800 border-red-200", Icon: AlertCircle },
    success: { cls: "bg-emerald-50/70 text-emerald-800 border-emerald-200", Icon: CheckCircle2 },
    info: { cls: "bg-brand-50/70 text-brand-800 border-brand-100", Icon: Info },
    warning: { cls: "bg-amber-50/70 text-amber-900 border-amber-200", Icon: TriangleAlert },
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm", tones.cls)}>
      <tones.Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-zinc-500">{label}</p>
        {icon && <span className="text-zinc-400 [&_svg]:size-4">{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </Card>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-zinc-200/60", className)} />;
}

export function PageHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}
