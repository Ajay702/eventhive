import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { requireOrgPage } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { ButtonLink, Card, EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { EventStatusBadge } from "@/components/event-badges";

export const metadata: Metadata = { title: "Events" };

export default function EventsPage() {
  return (
    <>
      <PageHeader title="Events" description="All events created by your organization." action={<ButtonLink href="/dashboard/events/new">＋ New event</ButtonLink>} />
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
        icon="🗓️"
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
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Event</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Registrations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {events.map((e) => {
              const capacity = Math.min(
                e.ticketCategories.reduce((a, c) => a + c.quantity, 0),
                e.maxRegistrations ?? Infinity,
              );
              return (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link href={`/dashboard/events/${e.id}`} className="font-medium text-slate-900 hover:text-brand-700">
                      {e.name}
                    </Link>
                    <p className="text-xs text-slate-500">{e.category} · /event/{e.slug}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDateTime(e.startAt)}</td>
                  <td className="px-5 py-3">
                    <EventStatusBadge event={e} />
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    {e._count.registrations}
                    <span className="text-slate-400"> / {capacity}</span>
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
