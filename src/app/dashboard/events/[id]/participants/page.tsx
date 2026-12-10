import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { loadOwnedEvent } from "@/lib/page-data";
import { participantWhere, readFilters } from "@/lib/participants";
import { formatDateTime } from "@/lib/dates";
import type { AnswerSnapshot } from "@/lib/registration";
import { Button, ButtonLink, Card, EmptyState, Input, Select, Skeleton } from "@/components/ui";
import { ParticipantRow } from "@/components/events/participant-row";

const PAGE_SIZE = 25;

export default function ParticipantsPage({ params, searchParams }: PageProps<"/dashboard/events/[id]/participants">) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      {Promise.all([params, searchParams]).then(([{ id }, sp]) => (
        <Participants id={id} searchParams={sp} />
      ))}
    </Suspense>
  );
}

async function Participants({ id, searchParams }: { id: string; searchParams: Record<string, string | string[] | undefined> }) {
  await loadOwnedEvent(id); // ownership check
  const filters = readFilters(searchParams);
  const page = Math.max(1, Number(searchParams.page) || 1);
  const where = participantWhere(id, filters);

  const [categories, total, filteredCount, registrations] = await Promise.all([
    prisma.ticketCategory.findMany({ where: { eventId: id }, orderBy: { position: "asc" }, select: { id: true, name: true } }),
    prisma.registration.count({ where: { eventId: id } }),
    prisma.registration.count({ where }),
    prisma.registration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { ticketCategory: { select: { name: true } } },
    }),
  ]);

  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]);
  const exportHref = `/api/events/${id}/export${query.size ? `?${query}` : ""}`;
  const pageHref = (n: number) => {
    const q = new URLSearchParams(query);
    q.set("page", String(n));
    return `?${q}`;
  };
  const pages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const hasFilters = query.size > 0;

  if (total === 0) {
    return (
      <EmptyState
        icon="🙋"
        title="No participants yet"
        description="Once people register on your public page they will show up here."
        action={<ButtonLink href={`/dashboard/events/${id}`}>Go to publishing</ButtonLink>}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Plain GET form: filters live in the URL, so they survive reloads and can be shared */}
      <Card className="p-4">
        <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" method="get">
          <Input name="q" defaultValue={filters.q} placeholder="Search name, email, phone or ID" aria-label="Search participants" />
          <Select name="category" defaultValue={filters.category ?? ""} aria-label="Ticket category">
            <option value="">All tickets</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input type="date" name="from" defaultValue={filters.from} aria-label="Registered from" title="Registered from" />
          <Input type="date" name="to" defaultValue={filters.to} aria-label="Registered to" title="Registered to" />
          <div className="flex gap-2">
            <Button type="submit">Filter</Button>
            {hasFilters && (
              <ButtonLink href="?" variant="ghost">
                Clear
              </ButtonLink>
            )}
          </div>
        </form>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Showing <strong>{filteredCount}</strong> of {total} participants{hasFilters && " (filtered)"}
        </p>
        <a href={exportHref} className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium shadow-sm hover:bg-slate-50">
          ⬇ Export CSV
        </a>
      </div>

      <Card className="overflow-hidden">
        {registrations.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No participants match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Contact</th>
                  <th className="px-5 py-3 font-medium">Ticket</th>
                  <th className="px-5 py-3 font-medium">Registered</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((r) => (
                  <ParticipantRow
                    key={r.id}
                    p={{
                      id: r.id,
                      code: r.code,
                      name: r.name,
                      email: r.email,
                      phone: r.phone,
                      ticket: r.ticketCategory.name,
                      registeredAt: formatDateTime(r.createdAt),
                      answers: r.answers as AnswerSnapshot,
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
          {page > 1 && <Link href={pageHref(page - 1)} className="rounded-lg border bg-white px-3 py-1.5 hover:bg-slate-50">← Prev</Link>}
          <span className="text-slate-500">
            Page {page} of {pages}
          </span>
          {page < pages && <Link href={pageHref(page + 1)} className="rounded-lg border bg-white px-3 py-1.5 hover:bg-slate-50">Next →</Link>}
        </nav>
      )}
    </div>
  );
}
