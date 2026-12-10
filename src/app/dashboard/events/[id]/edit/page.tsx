import { Suspense } from "react";
import { loadOwnedEvent, eventToFormValues } from "@/lib/page-data";
import { EventForm } from "@/components/events/event-form";
import { Skeleton } from "@/components/ui";

export default function EditEventPage({ params }: PageProps<"/dashboard/events/[id]/edit">) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-3xl" />}>
      {params.then(async ({ id }) => {
        const { event } = await loadOwnedEvent(id);
        return <EventForm eventId={event.id} initial={eventToFormValues(event)} />;
      })}
    </Suspense>
  );
}
