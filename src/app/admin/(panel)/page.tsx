import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { Badge, Card, CardHeader, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { EventStatusBadge } from "@/components/event-badges";
import { EventTakedown, OrgToggle } from "@/components/admin/admin-actions";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[70vh]" />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await requireAdminPage();
  const [orgs, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { events: true } } },
    }),
    prisma.event.findMany({
      orderBy: { createdAt: "desc" },
      include: { organization: { select: { name: true } }, _count: { select: { registrations: true } } },
    }),
    prisma.registration.count(),
  ]);

  return (
    <>
      <PageHeader title="Platform overview" description="All organizations and events on EventHive." />
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Organizations" value={orgs.length} hint={`${orgs.filter((o) => !o.isActive).length} deactivated`} />
        <StatCard label="Events" value={events.length} />
        <StatCard label="Published events" value={events.filter((e) => e.status === "PUBLISHED" && !e.takenDown).length} />
        <StatCard label="Total registrations" value={totalRegistrations} />
      </div>

      <Card className="mt-8 overflow-hidden">
        <CardHeader title="Organizations" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Organization</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">Events</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orgs.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3 font-medium">{o.name}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {o.email}
                    <p className="text-xs text-slate-400">{o.phone}</p>
                  </td>
                  <td className="px-5 py-3">{o._count.events}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3">{o.isActive ? <Badge color="green">Active</Badge> : <Badge color="red">Deactivated</Badge>}</td>
                  <td className="px-5 py-3 text-right">
                    <OrgToggle id={o.id} isActive={o.isActive} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-8 overflow-hidden">
        <CardHeader title="Events" description="Take down reported or inappropriate events. The organizer sees the reason." />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-5 py-3 font-medium">Organization</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Registrations</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="px-5 py-3">
                    {e.status === "PUBLISHED" && !e.takenDown ? (
                      <Link href={`/event/${e.slug}`} target="_blank" className="font-medium hover:text-brand-700">
                        {e.name} <ExternalLink className="inline size-3.5 text-slate-400" aria-hidden />
                      </Link>
                    ) : (
                      <span className="font-medium">{e.name}</span>
                    )}
                    {e.takenDown && e.takedownReason && <p className="text-xs text-red-600">{e.takedownReason}</p>}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{e.organization.name}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(e.startAt)}</td>
                  <td className="px-5 py-3">{e._count.registrations}</td>
                  <td className="px-5 py-3">
                    <EventStatusBadge event={e} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <EventTakedown id={e.id} takenDown={e.takenDown} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
