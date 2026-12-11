import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { requireOrgPage } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/dates";
import { ButtonLink, Card, CardHeader, EmptyState, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { EventStatusBadge } from "@/components/event-badges";
import { Avatar } from "@/components/avatar";
import { Activity, CalendarDays, CalendarPlus, ChevronRight, History, Plus, UserPlus, Users } from "lucide-react";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const org = await requireOrgPage();
  const now = new Date();

  // Every query is filtered by organizationId: an org only ever sees its own data
  const [events, totalRegistrations, recent] = await Promise.all([
    prisma.event.findMany({
      where: { organizationId: org.id },
      orderBy: { startAt: "asc" },
      include: { _count: { select: { registrations: true } } },
    }),
    prisma.registration.count({ where: { event: { organizationId: org.id } } }),
    prisma.registration.findMany({
      where: { event: { organizationId: org.id } },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { event: { select: { id: true, name: true } }, ticketCategory: { select: { name: true } } },
    }),
  ]);

  const active = events.filter((e) => e.status === "PUBLISHED" && !e.takenDown && e.endAt >= now);
  const upcoming = events.filter((e) => e.endAt >= now && e.status !== "CANCELLED");
  const past = events.filter((e) => e.endAt < now || e.status === "CANCELLED").reverse();

  return (
    <>
      <PageHeader
        title={`Welcome back, ${org.name}`}
        description="Here's what's happening with your events."
        action={
          <ButtonLink href="/dashboard/events/new">
            <Plus aria-hidden /> Create new event
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={events.length} icon={<CalendarDays />} />
        <StatCard label="Active events" value={active.length} hint="Published and not yet ended" icon={<Activity />} />
        <StatCard label="Total registrations" value={totalRegistrations} icon={<Users />} />
      </div>

      {events.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<CalendarPlus />}
            title="Create your first event"
            description="Set up the details, design a landing page, build the registration form and publish, all without code."
            action={<ButtonLink href="/dashboard/events/new">Create event</ButtonLink>}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <EventList title="Upcoming events" icon={<CalendarDays />} events={upcoming} empty="No upcoming events." />
            <EventList title="Past events" icon={<History />} events={past} empty="No past events yet." />
          </div>
          <Card>
            <CardHeader title="Recent registrations" icon={<UserPlus />} />
            {recent.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">No registrations yet. Publish an event and share its link.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.map((r) => (
                  <li key={r.id} className="flex items-start gap-3 px-5 py-3">
                    <Avatar name={r.name} />
                    <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{r.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      <Link href={`/dashboard/events/${r.event.id}/participants`} className="hover:underline">
                        {r.event.name}
                      </Link>{" "}
                      · {r.ticketCategory.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{formatDateTime(r.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
}

type ListEvent = {
  id: string;
  name: string;
  startAt: Date;
  endAt: Date;
  status: string;
  registrationOpen: boolean;
  takenDown: boolean;
  venue: string | null;
  mode: string;
  _count: { registrations: number };
};

function EventList({ title, icon, events, empty }: { title: string; icon: React.ReactNode; events: ListEvent[]; empty: string }) {
  return (
    <Card>
      <CardHeader title={title} icon={icon} />
      {events.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {events.slice(0, 6).map((e) => (
            <li key={e.id}>
              <Link href={`/dashboard/events/${e.id}`} className="group flex items-center gap-4 px-5 py-3 transition-colors hover:bg-slate-50">
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white shadow-xs">
                  <span className="text-[10px] font-semibold uppercase text-brand-600">{formatDate(e.startAt, { weekday: undefined, day: undefined, year: undefined })}</span>
                  <span className="text-lg font-semibold leading-none text-slate-900">{formatDate(e.startAt, { weekday: undefined, month: undefined, year: undefined })}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{e.name}</p>
                  <p className="truncate text-xs text-slate-500">{e.mode === "ONLINE" ? "Online" : e.venue}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-medium text-slate-900">{e._count.registrations}</p>
                  <p className="text-xs text-slate-500">registered</p>
                </div>
                <EventStatusBadge event={e} />
                <ChevronRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div>
      <Skeleton className="mb-6 h-9 w-72" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 lg:col-span-2" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}
