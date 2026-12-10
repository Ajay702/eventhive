import type { z } from "zod";
import { combineDateTime } from "@/lib/dates";
import type { eventSchema } from "@/lib/validation";

/** Maps the validated event form onto Event columns. */
export function eventDataFromInput(input: z.output<typeof eventSchema>) {
  return {
    name: input.name,
    description: input.description,
    category: input.category,
    startAt: combineDateTime(input.date, input.startTime),
    endAt: combineDateTime(input.endDate || input.date, input.endTime),
    mode: input.mode,
    venue: input.mode === "OFFLINE" ? input.venue : input.venue || null,
    onlineUrl: input.onlineUrl,
    organizerName: input.organizerName,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    bannerUrl: input.bannerUrl,
    logoUrl: input.logoUrl,
    images: input.images,
    videoUrl: input.videoUrl,
  };
}
