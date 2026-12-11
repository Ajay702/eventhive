import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { requireOrgPage } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { ButtonLink, Card, EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { EventStatusBadge } from "@/components/event-badges";
import { CalendarPlus, Plus } from "lucide-react";

export const metadata: Metadata = { title: "Events" };

export default function EventsPage() {
  return (
    <>
      <PageHeader title="Events" description="All events created by your organization." action={
          <ButtonLink href="/dashboard/events/new">
            <Plus aria-hidden /> New event
          </ButtonLink>
        } />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <EventsTable />
      </Suspense>
    </>
  );
}

async function EventsTable() {
  const org = await requireOrgPage();
  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { startAt: "desc" },
    include: {
      _count: { select: { registrations: true } },
      ticketCategories: { select: { quantity: true } },
    },
  });

  if (events.length === 0) {
    return (
      <EmptyState
        icon={<CalendarPlus />}
        title="No events yet"
        description="Create your first event to get a landing page and registration form."
        action={<ButtonLink href="/dashboard/events/new">Create event</ButtonLink>}
      />
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-left text-xs text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Event</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="w-48 px-5 py-3 font-medium">Registrations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {events.map((e) => {
              const capacity = Math.min(
                e.ticketCategories.reduce((a, c) => a + c.quantity, 0),
                e.maxRegistrations ?? Infinity,
              );
              return (
                <tr key={e.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <Link href={`/dashboard/events/${e.id}`} className="font-medium text-slate-900 hover:text-brand-700">
                      {e.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {e.category} · <span className="font-mono">/event/{e.slug}</span>
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDateTime(e.startAt)}</td>
                  <td className="px-5 py-3">
                    <EventStatusBadge event={e} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-medium text-slate-900">{e._count.registrations}</span>
                      <span className="text-slate-400">of {capacity}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${capacity ? Math.min(100, (e._count.registrations / capacity) * 100) : 0}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
