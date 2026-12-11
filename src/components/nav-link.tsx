"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  PenLine,
  PlusCircle,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./ui";

// Icons are referenced by name: server components can't pass component functions to a client component.
const ICONS = {
  overview: LayoutDashboard,
  events: CalendarDays,
  new: PlusCircle,
  details: PenLine,
  page: LayoutTemplate,
  form: ListChecks,
  tickets: Ticket,
  participants: Users,
  summary: ClipboardList,
} satisfies Record<string, LucideIcon>;

type Item = { href: string; label: string; exact?: boolean; icon?: keyof typeof ICONS };
type Variant = "sidebar" | "tabs" | "pills";

const linkClass = (variant: Variant, active: boolean) =>
  cn(
    "group flex shrink-0 items-center gap-2 text-sm font-medium transition-colors [&_svg]:size-4",
    variant === "sidebar" &&
      cn("rounded-md px-2.5 py-1.5", active ? "bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200" : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-950"),
    variant === "pills" && cn("rounded-md px-3 py-1.5", active ? "bg-zinc-100 text-zinc-950" : "text-zinc-600 hover:text-zinc-950"),
    variant === "tabs" &&
      cn(
        "relative px-1 pb-3 pt-1 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full",
        active ? "text-zinc-950 after:bg-zinc-950" : "text-zinc-500 hover:text-zinc-900",
      ),
  );

function iconClass(variant: Variant, active: boolean) {
  if (variant === "tabs") return active ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600";
  return active ? "text-brand-600" : "text-zinc-400 group-hover:text-zinc-600";
}

function Links({ items, variant, pathname }: { items: Item[]; variant: Variant; pathname: string | null }) {
  return items.map((item) => {
    const active =
      pathname !== null && (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/"));
    const Icon = item.icon ? ICONS[item.icon] : null;
    return (
      <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={linkClass(variant, active)}>
        {Icon && <Icon className={iconClass(variant, active)} aria-hidden />}
        {item.label}
      </Link>
    );
  });
}

function ActiveLinks(props: { items: Item[]; variant: Variant }) {
  return <Links {...props} pathname={usePathname()} />;
}

/**
 * Navigation links that highlight the current section.
 * The current URL is only known at request time, so the highlighted version streams in
 * behind a Suspense boundary; the plain links render immediately as the fallback.
 */
export function NavLinks({ items, variant = "pills" }: { items: Item[]; variant?: Variant }) {
  return (
    <Suspense fallback={<Links items={items} variant={variant} pathname={null} />}>
      <ActiveLinks items={items} variant={variant} />
    </Suspense>
  );
}
