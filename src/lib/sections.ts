import { z } from "zod";

// Shared by the builder (client) and the API (server).
// Every landing page section stores its own payload in PageSection.content (JSON);
// these schemas define and validate that payload per section type.

const text = (max: number) => z.string().trim().max(max);
// Only uploaded files or http(s) links: blocks "javascript:" URLs from ending up in href/src (XSS)
const safeUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || v.startsWith("/api/files/") || /^https?:\/\//i.test(v), "Links must start with http:// or https://");
const optionalUrl = safeUrl.optional();

export const sectionContentSchemas = {
  ABOUT: z.object({ body: text(5000).default(""), image: optionalUrl }),
  SCHEDULE: z.object({
    items: z
      .array(z.object({ time: text(60).default(""), title: text(150).default(""), description: text(500).optional() }))
      .max(50)
      .default([]),
  }),
  SPEAKERS: z.object({
    items: z
      .array(z.object({ name: text(100).default(""), role: text(150).optional(), bio: text(600).optional(), photo: optionalUrl }))
      .max(50)
      .default([]),
  }),
  SPONSORS: z.object({
    items: z
      .array(z.object({ name: text(100).default(""), tier: text(50).optional(), logo: optionalUrl, url: optionalUrl }))
      .max(50)
      .default([]),
  }),
  VENUE: z.object({ address: text(500).optional(), directions: text(1000).optional(), mapUrl: optionalUrl }),
  FAQ: z.object({
    items: z.array(z.object({ question: text(300).default(""), answer: text(2000).default("") })).max(50).default([]),
  }),
  CONTACT: z.object({ email: text(200).optional(), phone: text(40).optional(), note: text(500).optional() }),
  GALLERY: z.object({ images: z.array(safeUrl).max(24).default([]) }),
} as const;

export type SectionType = keyof typeof sectionContentSchemas;
export const SECTION_TYPES = Object.keys(sectionContentSchemas) as SectionType[];

export type SectionContent<T extends SectionType = SectionType> = z.infer<(typeof sectionContentSchemas)[T]>;

export const SECTION_META: Record<SectionType, { label: string; defaultTitle: string; description: string }> = {
  ABOUT: { label: "About the Event", defaultTitle: "About the Event", description: "Long description with an optional image" },
  SCHEDULE: { label: "Event Schedule", defaultTitle: "Schedule", description: "Agenda items with times" },
  SPEAKERS: { label: "Speakers / Guests", defaultTitle: "Speakers", description: "People with photo, role and bio" },
  SPONSORS: { label: "Sponsors", defaultTitle: "Our Sponsors", description: "Sponsor logos and links" },
  VENUE: { label: "Venue Details", defaultTitle: "Venue", description: "Address, directions and map link" },
  FAQ: { label: "FAQs", defaultTitle: "Frequently Asked Questions", description: "Questions and answers" },
  CONTACT: { label: "Contact Information", defaultTitle: "Contact Us", description: "Email, phone and a note" },
  GALLERY: { label: "Image Gallery", defaultTitle: "Gallery", description: "A grid of uploaded images" },
};

export function emptyContent(type: SectionType): SectionContent {
  return sectionContentSchemas[type].parse({});
}

export const TEMPLATES = [
  { id: "classic", name: "Classic", description: "Full-width banner hero with centred text" },
  { id: "modern", name: "Modern", description: "Split hero with image on the side and card sections" },
  { id: "minimal", name: "Minimal", description: "Typography first, lots of white space" },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];

export const FONTS = [
  { id: "inter", name: "Inter", css: "var(--font-inter), system-ui, sans-serif" },
  { id: "poppins", name: "Poppins", css: "var(--font-poppins), system-ui, sans-serif" },
  { id: "playfair", name: "Playfair Display", css: "var(--font-playfair), Georgia, serif" },
  { id: "grotesk", name: "Space Grotesk", css: "var(--font-grotesk), system-ui, sans-serif" },
] as const;
export type FontId = (typeof FONTS)[number]["id"];

export function fontCss(id: string) {
  return (FONTS.find((f) => f.id === id) ?? FONTS[0]).css;
}

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #2563eb");

export const landingPageSchema = z.object({
  template: z.enum(["classic", "modern", "minimal"]),
  heroHeading: z.string().trim().min(1, "Heading is required").max(150),
  heroSubheading: z.string().trim().max(300).optional().nullable(),
  heroImageUrl: z
    .string()
    .trim()
    .max(1000)
    .refine((v) => v === "" || v.startsWith("/api/files/") || /^https?:\/\//.test(v), "Invalid image URL")
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  highlights: z.array(z.string().trim().min(1).max(120)).max(12),
  primaryColor: hex,
  accentColor: hex,
  backgroundColor: hex,
  textColor: hex,
  fontFamily: z.enum(["inter", "poppins", "playfair", "grotesk"]),
  buttonStyle: z.enum(["rounded", "pill", "square"]),
  sections: z
    .array(
      z.object({
        id: z.string().optional(),
        type: z.enum(SECTION_TYPES as [SectionType, ...SectionType[]]),
        title: z.string().trim().min(1, "Section title is required").max(100),
        visible: z.boolean(),
        content: z.unknown(),
      }),
    )
    .max(30),
});
export type LandingPageInput = z.infer<typeof landingPageSchema>;

/** Validate each section's content against the schema for its type. */
export function parseSections(sections: LandingPageInput["sections"]) {
  return sections.map((s) => {
    const result = sectionContentSchemas[s.type].safeParse(s.content ?? {});
    if (!result.success) {
      throw new Error(`Invalid content in section "${s.title}": ${result.error.issues[0]?.message}`);
    }
    return { ...s, content: result.data };
  });
}
