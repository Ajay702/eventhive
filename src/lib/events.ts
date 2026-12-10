import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { ApiError } from "./api";
import { randomCode, slugify } from "./ids";
import { computeAvailability, type PublicField } from "./registration";
import { emptyContent, type SectionType } from "./sections";

/**
 * The single place where organization ownership is checked.
 * Every organizer API route loads the event through this, so one organization
 * can never read or change another organization's event, even by guessing IDs.
 */
export async function getOwnedEvent(eventId: string, organizationId: string) {
  const event = await prisma.event.findFirst({ where: { id: eventId, organizationId } });
  // 404 (not 403) so we don't reveal that the event exists
  if (!event) throw new ApiError(404, "Event not found");
  return event;
}

/** Readable, unique slug: "TechFest 2027" -> "techfest-2027", or "techfest-2027-x7k2" if taken. */
export async function uniqueSlug(name: string, excludeEventId?: string) {
  const base = slugify(name) || "event";
  let candidate = base;
  for (let i = 0; i < 5; i++) {
    const existing = await prisma.event.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeEventId) return candidate;
    candidate = `${base}-${randomCode(4).toLowerCase()}`;
  }
  return `${base}-${randomCode(8).toLowerCase()}`;
}

/** Sensible defaults so a new event already has a usable page, form and ticket. */
export function defaultEventChildren(event: { name: string; description: string; venue: string | null; contactEmail: string; contactPhone: string | null }) {
  const sectionTypes: SectionType[] = ["ABOUT", "SCHEDULE", "SPEAKERS", "VENUE", "FAQ", "CONTACT"];
  const titles: Record<SectionType, string> = {
    ABOUT: "About the Event",
    SCHEDULE: "Schedule",
    SPEAKERS: "Speakers",
    SPONSORS: "Our Sponsors",
    VENUE: "Venue",
    FAQ: "Frequently Asked Questions",
    CONTACT: "Contact Us",
    GALLERY: "Gallery",
  };
  const contentFor = (type: SectionType) => {
    if (type === "ABOUT") return { body: event.description };
    if (type === "VENUE") return { address: event.venue ?? "" };
    if (type === "CONTACT") return { email: event.contactEmail, phone: event.contactPhone ?? "" };
    return emptyContent(type);
  };

  return {
    landingPage: {
      create: {
        heroHeading: event.name,
        heroSubheading: null,
        highlights: [],
        sections: {
          create: sectionTypes.map((type, position) => ({
            type,
            title: titles[type],
            position,
            content: contentFor(type) as Prisma.InputJsonValue,
          })),
        },
      },
    },
    formFields: {
      create: [
        { systemKey: "name", label: "Full name", type: "SHORT_TEXT" as const, required: true, position: 0, placeholder: "Your full name" },
        { systemKey: "email", label: "Email", type: "EMAIL" as const, required: true, position: 1, placeholder: "you@example.com" },
        { systemKey: "phone", label: "Phone", type: "PHONE" as const, required: false, position: 2, placeholder: "+91 98765 43210" },
      ],
    },
    ticketCategories: { create: [{ name: "General", quantity: 100, position: 0 }] },
  };
}

/** Registrations per ticket category for one event. */
export async function categoryCounts(eventId: string) {
  const grouped = await prisma.registration.groupBy({
    by: ["ticketCategoryId"],
    where: { eventId },
    _count: { _all: true },
  });
  return Object.fromEntries(grouped.map((g) => [g.ticketCategoryId, g._count._all])) as Record<string, number>;
}

/** Everything the public landing page needs, or null if it should not be visible. */
export async function getPublicEvent(slug: string) {
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organization: { select: { name: true, logoUrl: true, isActive: true } },
      landingPage: { include: { sections: { orderBy: { position: "asc" } } } },
      formFields: { orderBy: { position: "asc" } },
      ticketCategories: { orderBy: { position: "asc" } },
    },
  });
  if (!event || event.status === "DRAFT" || event.takenDown || !event.organization.isActive) return null;
  return withAvailability(event);
}

type EventWithTickets = {
  id: string;
  status: string;
  takenDown: boolean;
  registrationOpen: boolean;
  registrationStartAt: Date | null;
  registrationEndAt: Date | null;
  endAt: Date;
  maxRegistrations: number | null;
  ticketCategories: { id: string; quantity: number }[];
};

/** Adds registration counts and "can people register right now?" to an event. */
export async function withAvailability<E extends EventWithTickets>(event: E) {
  const counts = await categoryCounts(event.id);
  const totalRegistrations = Object.values(counts).reduce((a, b) => a + b, 0);
  const availability = computeAvailability({
    ...event,
    totalRegistrations,
    categories: event.ticketCategories.map((c) => ({ id: c.id, quantity: c.quantity, registered: counts[c.id] ?? 0 })),
  });
  return { event, counts, totalRegistrations, availability };
}

export function toPublicFields(fields: PublicField[]): PublicField[] {
  return fields.map((f) => ({
    id: f.id,
    systemKey: f.systemKey,
    label: f.label,
    type: f.type,
    required: f.required,
    placeholder: f.placeholder,
    helpText: f.helpText,
    options: f.options,
    minLength: f.minLength,
    maxLength: f.maxLength,
    minValue: f.minValue,
    maxValue: f.maxValue,
  }));
}
