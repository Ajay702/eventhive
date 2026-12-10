import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma } from "./db";
import { requireOrgPage } from "./auth";
import { splitDateTime } from "./dates";
import type { EventFormValues } from "@/components/events/event-form";

/**
 * For dashboard pages: the event, only if it belongs to the logged-in organization.
 * Wrapped in React.cache so the layout and the page share one query per request.
 */
export const loadOwnedEvent = cache(async (id: string) => {
  const org = await requireOrgPage();
  const event = await prisma.event.findFirst({ where: { id, organizationId: org.id } });
  if (!event) notFound();
  return { org, event };
});

export function eventToFormValues(event: {
  name: string; description: string; category: string; startAt: Date; endAt: Date; mode: "OFFLINE" | "ONLINE";
  venue: string | null; onlineUrl: string | null; organizerName: string; contactEmail: string; contactPhone: string | null;
  bannerUrl: string | null; logoUrl: string | null; images: string[]; videoUrl: string | null;
}): EventFormValues {
  const start = splitDateTime(event.startAt);
  const end = splitDateTime(event.endAt);
  return {
    name: event.name,
    description: event.description,
    category: event.category,
    date: start.date,
    endDate: end.date === start.date ? "" : end.date,
    startTime: start.time,
    endTime: end.time,
    mode: event.mode,
    venue: event.venue ?? "",
    onlineUrl: event.onlineUrl ?? "",
    organizerName: event.organizerName,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone ?? "",
    bannerUrl: event.bannerUrl,
    logoUrl: event.logoUrl,
    images: event.images,
    videoUrl: event.videoUrl ?? "",
  };
}
