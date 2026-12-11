import type { LandingPage, PageSection, Event } from "@prisma/client";
import type { LandingEvent, LandingSection, LandingSettings } from "@/components/landing/types";

/** Converts DB rows into the plain props used by <LandingPage />. */
export function toLandingProps(event: Event, page: (LandingPage & { sections: PageSection[] }) | null) {
  const landingEvent: LandingEvent = {
    name: event.name,
    category: event.category,
    description: event.description,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    mode: event.mode,
    venue: event.venue,
    bannerUrl: event.bannerUrl,
    logoUrl: event.logoUrl,
    images: event.images,
    videoUrl: event.videoUrl,
    organizerName: event.organizerName,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone,
    status: event.status,
  };
  const settings: LandingSettings = {
    template: (page?.template as LandingSettings["template"]) ?? "classic",
    heroHeading: page?.heroHeading ?? event.name,
    heroSubheading: page?.heroSubheading ?? null,
    heroImageUrl: page?.heroImageUrl ?? null,
    highlights: page?.highlights ?? [],
    primaryColor: page?.primaryColor ?? "#2563eb",
    accentColor: page?.accentColor ?? "#f59e0b",
    backgroundColor: page?.backgroundColor ?? "#ffffff",
    textColor: page?.textColor ?? "#0f172a",
    fontFamily: (page?.fontFamily as LandingSettings["fontFamily"]) ?? "inter",
    buttonStyle: (page?.buttonStyle as LandingSettings["buttonStyle"]) ?? "rounded",
  };
  const sections: LandingSection[] = (page?.sections ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((s) => ({ id: s.id, type: s.type, title: s.title, visible: s.visible, content: s.content }));
  return { event: landingEvent, settings, sections };
}
