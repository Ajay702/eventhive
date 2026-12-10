import Link from "next/link";
import { Suspense } from "react";
import { loadOwnedEvent } from "@/lib/page-data";
import { formatDateTime } from "@/lib/dates";
import { NavLinks } from "@/components/nav-link";
import { EventStatusBadge } from "@/components/event-badges";
import { Skeleton } from "@/components/ui";

const TABS = [
  { href: "", label: "Overview", exact: true },
  { href: "/edit", label: "Details" },
  { href: "/page-builder", label: "Landing page" },
  { href: "/form", label: "Registration form" },
  { href: "/tickets", label: "Tickets" },
  { href: "/participants", label: "Participants" },
];

async function EventHeader({ id }: { id: string }) {
  const { event } = await loadOwnedEvent(id);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{event.name}</h1>
      <EventStatusBadge event={event} />
      <span className="w-full text-sm text-slate-500 sm:w-auto">{formatDateTime(event.startAt)}</span>
    </div>
  );
}

export default function EventLayout({ children, params }: LayoutProps<"/dashboard/events/[id]">) {
  return (
    <div>
      <Link href="/dashboard/events" className="text-sm text-slate-500 hover:text-slate-800">
        ← All events
      </Link>
      <div className="mt-2">
        <Suspense fallback={<Skeleton className="h-8 w-80" />}>
          {params.then(({ id }) => <EventHeader id={id} />)}
        </Suspense>
      </div>
      <Suspense fallback={<div className="mt-5 h-10 border-b border-slate-200" />}>
        {params.then(({ id }) => (
          <nav className="mt-5 -mx-4 flex gap-1 overflow-x-auto border-b border-slate-200 px-4 pb-2 sm:mx-0 sm:px-0">
            <NavLinks items={TABS.map((t) => ({ ...t, href: `/dashboard/events/${id}${t.href}` }))} />
          </nav>
        ))}
      </Suspense>
      <div className="mt-6">{children}</div>
    </div>
  );
}
