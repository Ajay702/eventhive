import type { Metadata } from "next";
import { Suspense } from "react";
import { requireOrgPage } from "@/lib/auth";
import { EventForm } from "@/components/events/event-form";
import { PageHeader, Skeleton } from "@/components/ui";

export const metadata: Metadata = { title: "Create event" };

export default function NewEventPage() {
  return (
    <>
      <PageHeader title="Create a new event" description="Four quick steps. You'll design the landing page and registration form next." />
      <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-3xl" />}>
        <NewEventForm />
      </Suspense>
    </>
  );
}

async function NewEventForm() {
  const org = await requireOrgPage();
  return (
    <EventForm
      initial={{
        name: "",
        description: "",
        category: "",
        date: "",
        endDate: "",
        startTime: "10:00",
        endTime: "17:00",
        mode: "OFFLINE",
        venue: "",
        onlineUrl: "",
        // Organizer details default to the organization's own details
        organizerName: org.name,
        contactEmail: org.email,
        contactPhone: org.phone,
        bannerUrl: null,
        logoUrl: org.logoUrl,
        images: [],
        videoUrl: "",
      }}
    />
  );
}
