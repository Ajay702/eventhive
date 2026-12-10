import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { loadOwnedEvent } from "@/lib/page-data";
import { categoryCounts } from "@/lib/events";
import { splitDateTime } from "@/lib/dates";
import { TicketsEditor } from "@/components/events/tickets-editor";
import { Skeleton } from "@/components/ui";

export default function TicketsPage({ params }: PageProps<"/dashboard/events/[id]/tickets">) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-4xl" />}>
      {params.then(async ({ id }) => {
        const { event } = await loadOwnedEvent(id);
        const [categories, counts] = await Promise.all([
          prisma.ticketCategory.findMany({ where: { eventId: id }, orderBy: { position: "asc" } }),
          categoryCounts(id),
        ]);
        return (
          <TicketsEditor
            // Saving updates the event, so the new updatedAt remounts the editor with the saved IDs
            key={event.updatedAt.toISOString()}
            eventId={id}
            initial={{
              categories: categories.map((c) => ({ id: c.id, name: c.name, description: c.description, quantity: c.quantity, registered: counts[c.id] ?? 0 })),
              maxRegistrations: event.maxRegistrations,
              regStart: splitDateTime(event.registrationStartAt),
              regEnd: splitDateTime(event.registrationEndAt),
            }}
          />
        );
      })}
    </Suspense>
  );
}
