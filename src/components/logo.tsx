import Link from "next/link";
import { cn } from "./ui";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-7 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_1px_2px_rgb(0_0_0/0.15)]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 2.5 20.5 7.25v9.5L12 21.5l-8.5-4.75v-9.5L12 2.5Z" />
        <path d="M9 12h6M12 9v6" />
      </svg>
      <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-brand-500 ring-2 ring-white" />
    </span>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 text-[15px] font-semibold tracking-tight text-zinc-950", className)}>
      <LogoMark />
      <span>EventHive</span>
    </Link>
  );
}
