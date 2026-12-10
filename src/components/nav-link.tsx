"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "./ui";

type Item = { href: string; label: string; exact?: boolean };

const linkClass = (active: boolean) =>
  cn(
    "shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  );

function ActiveLinks({ items }: { items: Item[] }) {
  const pathname = usePathname();
  return items.map((item) => {
    const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={linkClass(active)}>
        {item.label}
      </Link>
    );
  });
}

/**
 * Navigation links that highlight the current section.
 * The current URL is only known at request time, so the highlighted version streams in
 * behind a Suspense boundary; the plain links render immediately as the fallback.
 */
export function NavLinks({ items }: { items: Item[] }) {
  return (
    <Suspense
      fallback={items.map((item) => (
        <Link key={item.href} href={item.href} className={linkClass(false)}>
          {item.label}
        </Link>
      ))}
    >
      <ActiveLinks items={items} />
    </Suspense>
  );
}
