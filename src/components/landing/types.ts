import type { SectionType } from "@/lib/sections";

// Plain data the landing page renderer needs. Dates are strings so the same object
// can be passed from server components and held in client state in the builder.

export type LandingEvent = {
  name: string;
  category: string;
  description: string;
  startAt: string;
  endAt: string;
  mode: "OFFLINE" | "ONLINE";
  venue: string | null;
  bannerUrl: string | null;
  logoUrl: string | null;
  images: string[];
  videoUrl: string | null;
  organizerName: string;
  contactEmail: string;
  contactPhone: string | null;
  status?: string;
};

export type LandingSettings = {
  template: "classic" | "modern" | "minimal";
  heroHeading: string;
  heroSubheading: string | null;
  heroImageUrl: string | null;
  highlights: string[];
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: "inter" | "poppins" | "playfair" | "grotesk";
  buttonStyle: "rounded" | "pill" | "square";
};

export type LandingSection = {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
};
