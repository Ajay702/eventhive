import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { loadOwnedEvent } from "@/lib/page-data";
import { withAvailability } from "@/lib/events";
import { dayKey, formatDate, formatDateTime } from "@/lib/dates";
import { Alert, ButtonLink, Card, CardHeader, Skeleton, StatCard, cn } from "@/components/ui";
import { EventActions } from "@/components/events/event-actions";
import { RegistrationsChart } from "@/components/events/registrations-chart";
import { CopyLink } from "@/components/copy-link";

export default function EventOverviewPage({ params, searchParams }: PageProps<"/dashboard/events/[id]">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      {Promise.all([params, searchParams]).then(([{ id }, sp]) => (
        <Overview id={id} justCreated={sp.created === "1"} />
      ))}
    </Suspense>
  );
}

async function Overview({ id, justCreated }: { id: string; justCreated: boolean }) {
  const { event: base } = await loadOwnedEvent(id);
  const event = await prisma.event.findUniqueOrThrow({
    where: { id: base.id },
    include: {
      ticketCategories: { orderBy: { position: "asc" } },
      _count: { select: { formFields: true } },
      landingPage: { select: { updatedAt: true, _count: { select: { sections: true } } } },
    },
  });
  const { counts, totalRegistrations, availability } = await withAvailability(event);
  const registrations = await prisma.registration.findMany({
    where: { eventId: id },
    select: { createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  // Registrations per day for the chart, including days with zero registrations
  const perDay = new Map<string, number>();
  for (const r of registrations) perDay.set(dayKey(r.createdAt), (perDay.get(dayKey(r.createdAt)) ?? 0) + 1);
  const chartData: { day: string; count: number }[] = [];
  if (registrations.length) {
    const lastKey = dayKey(new Date());
    // Walk day by day (noon IST avoids any DST/offset edge cases), at most ~4 months
    let d = new Date(`${dayKey(registrations[0].createdAt)}T12:00:00+05:30`);
    while (dayKey(d) <= lastKey && chartData.length < 120) {
      chartData.push({ day: formatDate(d, { weekday: undefined, year: undefined }), count: perDay.get(dayKey(d)) ?? 0 });
      d = new Date(d.getTime() + 24 * 60 * 60 * 1000);
    }
  }

  const capacity = Math.min(event.ticketCategories.reduce((a, c) => a + c.quantity, 0), event.maxRegistrations ?? Infinity);
  const publicPath = `/event/${event.slug}`;
  const checklist = [
    { done: true, label: "Event details", href: `/dashboard/events/${id}/edit` },
    { done: (event.landingPage?._count.sections ?? 0) > 0, label: "Design the landing page", href: `/dashboard/events/${id}/page-builder` },
    { done: event._count.formFields > 0, label: "Build the registration form", href: `/dashboard/events/${id}/form` },
    { done: event.ticketCategories.length > 0, label: "Set ticket categories", href: `/dashboard/events/${id}/tickets` },
    { done: event.status === "PUBLISHED", label: "Publish", href: null },
  ];

  return (
    <div className="space-y-6">
      {justCreated && (
        <Alert tone="success">
          Event created! We added a default landing page, form (name, email, phone) and a &quot;General&quot; ticket. Customize them below, then publish.
        </Alert>
      )}
      {event.takenDown && <Alert>This event was taken down by the platform admin: {event.takedownReason}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total registrations" value={totalRegistrations} />
        <StatCard label="Seats remaining" value={availability.seatsLeft} hint={`of ${capacity} total capacity`} />
        <StatCard
          label="Registration status"
          value={<span className={cn("text-lg", availability.open ? "text-emerald-600" : "text-amber-600")}>{availability.open ? "Open" : "Closed"}</span>}
          hint={availability.reason ?? "Accepting registrations"}
        />
        <StatCard label="Event date" value={<span className="text-lg">{formatDate(event.startAt)}</span>} hint={formatDateTime(event.startAt).split(", ").pop()} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Publishing" description={event.status === "PUBLISHED" ? "Your page is live. Share the link below." : "Publish to make the page and form visible to everyone."} />
            <div className="space-y-4 p-5">
              <CopyLink path={publicPath} />
              <div className="flex flex-wrap gap-2">
                <ButtonLink href={`/dashboard/events/${id}/preview`} variant="secondary" size="sm">
                  👁 Preview page
                </ButtonLink>
                {event.status === "PUBLISHED" && (
                  <ButtonLink href={publicPath} target="_blank" variant="secondary" size="sm">
                    Open public page ↗
                  </ButtonLink>
                )}
              </div>
              <EventActions eventId={id} status={event.status} registrationOpen={event.registrationOpen} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Registrations over time" />
            <div className="p-5">
              {chartData.length ? (
                <RegistrationsChart data={chartData} />
              ) : (
                <p className="py-10 text-center text-sm text-slate-500">The chart appears after the first registration.</p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Setup checklist" />
            <ul className="space-y-1 p-3">
              {checklist.map((c) => (
                <li key={c.label}>
                  {c.href ? (
                    <Link href={c.href} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-slate-50">
                      <Check done={c.done} /> {c.label}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-3 px-2 py-2 text-sm">
                      <Check done={c.done} /> {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader
              title="By ticket category"
              action={<Link href={`/dashboard/events/${id}/tickets`} className="text-sm text-brand-600 hover:underline">Edit</Link>}
            />
            <ul className="space-y-4 p-5">
              {event.ticketCategories.map((c) => {
                const registered = counts[c.id] ?? 0;
                const pct = Math.min(100, Math.round((registered / c.quantity) * 100));
                return (
                  <li key={c.id}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-slate-800">{c.name}</span>
                      <span className="tabular-nums text-slate-500">
                        {registered} / {c.quantity}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{availability.perCategory[c.id] ?? 0} seats left</p>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Check({ done }: { done: boolean }) {
  return (
    <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs", done ? "bg-emerald-500 text-white" : "border-2 border-slate-300")}>
      {done ? "✓" : ""}
    </span>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
