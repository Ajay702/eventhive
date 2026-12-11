import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, ChevronLeft, MapPin, Video } from "lucide-react";
import { loadOwnedEvent } from "@/lib/page-data";
import { formatDateTime } from "@/lib/dates";
import { NavLinks } from "@/components/nav-link";
import { EventStatusBadge } from "@/components/event-badges";
import { Skeleton } from "@/components/ui";

const TABS = [
  { href: "", label: "Overview", exact: true, icon: "summary" as const },
  { href: "/edit", label: "Details", icon: "details" as const },
  { href: "/page-builder", label: "Landing page", icon: "page" as const },
  { href: "/form", label: "Registration form", icon: "form" as const },
  { href: "/tickets", label: "Tickets", icon: "tickets" as const },
  { href: "/participants", label: "Participants", icon: "participants" as const },
];

async function EventHeader({ id }: { id: string }) {
  const { event } = await loadOwnedEvent(id);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">{event.name}</h1>
        <EventStatusBadge event={event} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" aria-hidden /> {formatDateTime(event.startAt)}
        </span>
        <span className="inline-flex min-w-0 items-center gap-1.5">
          {event.mode === "ONLINE" ? <Video className="size-3.5" aria-hidden /> : <MapPin className="size-3.5" aria-hidden />}
          <span className="truncate">{event.mode === "ONLINE" ? "Online" : event.venue}</span>
        </span>
      </div>
    </div>
  );
}

export default function EventLayout({ children, params }: LayoutProps<"/dashboard/events/[id]">) {
  return (
    <div>
      <Link href="/dashboard/events" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <ChevronLeft className="size-4" aria-hidden /> All events
      </Link>
      <div className="mt-3">
        <Suspense fallback={<Skeleton className="h-14 w-80" />}>
          {params.then(({ id }) => <EventHeader id={id} />)}
        </Suspense>
      </div>
      <Suspense fallback={<div className="mt-6 h-10 border-b border-zinc-200" />}>
        {params.then(({ id }) => (
          <nav className="-mx-4 mt-6 flex gap-5 overflow-x-auto border-b border-zinc-200 px-4 sm:mx-0 sm:px-0">
            <NavLinks variant="tabs" items={TABS.map((t) => ({ ...t, href: `/dashboard/events/${id}${t.href}` }))} />
          </nav>
        ))}
      </Suspense>
      <div className="mt-8">{children}</div>
    </div>
  );
}
