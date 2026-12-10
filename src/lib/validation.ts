import { z } from "zod";

// Schemas shared by client forms and API routes, so both sides validate the same way.

export const PHONE_REGEX = /^\+?[0-9]{7,15}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Removes spaces, dashes and brackets so "+91 98765-43210" validates as a phone number. */
export function normalizePhone(value: string) {
  return value.replace(/[\s\-()]/g, "");
}

const phone = z
  .string()
  .trim()
  .transform(normalizePhone)
  .refine((v) => PHONE_REGEX.test(v), "Enter a valid phone number (7–15 digits, optional +)");

const email = z.string().trim().toLowerCase().regex(EMAIL_REGEX, "Enter a valid email address").max(200);

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100)
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

const optionalString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

// Uploaded files are served from /api/files/..., external links must be http(s).
const assetUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || v.startsWith("/api/files/") || /^https?:\/\//.test(v), "Invalid file URL");
const optionalAsset = assetUrl.optional().nullable().transform((v) => (v ? v : null));

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Organization name is required").max(120),
  email,
  phone,
  password,
  logoUrl: optionalAsset,
  description: optionalString(1000),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const EVENT_CATEGORIES = [
  "Conference",
  "Workshop",
  "Meetup",
  "Hackathon",
  "Seminar",
  "Webinar",
  "Cultural",
  "Sports",
  "Concert",
  "Other",
] as const;

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");
const timeString = z.string().regex(/^\d{2}:\d{2}$/, "Pick a time");

export const eventSchema = z
  .object({
    name: z.string().trim().min(3, "Event name must be at least 3 characters").max(150),
    description: z.string().trim().min(10, "Add a short description (10+ characters)").max(5000),
    category: z.enum(EVENT_CATEGORIES, { message: "Pick a category" }),
    date: dateString,
    startTime: timeString,
    endTime: timeString,
    endDate: dateString.optional().or(z.literal("")),
    mode: z.enum(["OFFLINE", "ONLINE"]),
    venue: optionalString(300),
    onlineUrl: optionalString(500),
    organizerName: z.string().trim().min(2, "Organizer name is required").max(120),
    contactEmail: email,
    contactPhone: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v ? normalizePhone(v) : null))
      .refine((v) => v === null || PHONE_REGEX.test(v), "Enter a valid phone number"),
    bannerUrl: optionalAsset,
    logoUrl: optionalAsset,
    images: z.array(assetUrl).max(12).default([]),
    videoUrl: optionalString(500).refine((v) => v === null || /^https?:\/\//.test(v), "Video link must be a URL"),
  })
  .superRefine((data, ctx) => {
    const endDate = data.endDate || data.date;
    if (`${endDate}T${data.endTime}` <= `${data.date}T${data.startTime}`) {
      ctx.addIssue({ code: "custom", path: ["endTime"], message: "End must be after the start" });
    }
    if (data.mode === "OFFLINE" && !data.venue) {
      ctx.addIssue({ code: "custom", path: ["venue"], message: "Venue is required for offline events" });
    }
    if (data.onlineUrl && !/^https?:\/\//.test(data.onlineUrl)) {
      ctx.addIssue({ code: "custom", path: ["onlineUrl"], message: "Meeting link must start with http(s)://" });
    }
  });
export type EventInput = z.input<typeof eventSchema>;

export const ticketsSchema = z
  .object({
    categories: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z.string().trim().min(1, "Ticket name is required").max(80),
          description: optionalString(300),
          quantity: z.coerce.number().int("Whole numbers only").min(1, "Quantity must be at least 1").max(1_000_000),
        }),
      )
      .min(1, "Add at least one ticket category")
      .max(20),
    maxRegistrations: z.coerce.number().int().min(1).max(10_000_000).nullable(),
    registrationStartAt: z.string().datetime({ offset: true }).nullable(),
    registrationEndAt: z.string().datetime({ offset: true }).nullable(),
  })
  .superRefine((data, ctx) => {
    if (
      data.registrationStartAt &&
      data.registrationEndAt &&
      new Date(data.registrationEndAt) <= new Date(data.registrationStartAt)
    ) {
      ctx.addIssue({ code: "custom", path: ["registrationEndAt"], message: "Registration must close after it opens" });
    }
    const names = data.categories.map((c) => c.name.toLowerCase());
    if (new Set(names).size !== names.length) {
      ctx.addIssue({ code: "custom", path: ["categories"], message: "Ticket names must be unique" });
    }
  });

export const FIELD_TYPES = [
  "SHORT_TEXT",
  "LONG_TEXT",
  "EMAIL",
  "PHONE",
  "NUMBER",
  "DROPDOWN",
  "RADIO",
  "CHECKBOX",
  "DATE",
  "FILE",
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export const CHOICE_TYPES: FieldType[] = ["DROPDOWN", "RADIO", "CHECKBOX"];

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  SHORT_TEXT: "Short text",
  LONG_TEXT: "Long text",
  EMAIL: "Email",
  PHONE: "Phone",
  NUMBER: "Number",
  DROPDOWN: "Dropdown",
  RADIO: "Radio buttons",
  CHECKBOX: "Checkboxes",
  DATE: "Date",
  FILE: "File upload",
};

const optionalNumber = z.coerce.number().optional().nullable();

export const formFieldsSchema = z
  .array(
    z
      .object({
        id: z.string().optional(),
        systemKey: z.enum(["name", "email", "phone"]).nullable().optional(),
        label: z.string().trim().min(1, "Every field needs a label").max(120),
        type: z.enum(FIELD_TYPES),
        required: z.boolean(),
        placeholder: optionalString(150),
        helpText: optionalString(300),
        options: z.array(z.string().trim().min(1).max(120)).max(50).default([]),
        minLength: optionalNumber,
        maxLength: optionalNumber,
        minValue: optionalNumber,
        maxValue: optionalNumber,
      })
      .superRefine((f, ctx) => {
        if (CHOICE_TYPES.includes(f.type) && f.options.length === 0) {
          ctx.addIssue({ code: "custom", path: ["options"], message: `"${f.label}" needs at least one option` });
        }
        if (f.minLength != null && f.maxLength != null && f.minLength > f.maxLength) {
          ctx.addIssue({ code: "custom", path: ["minLength"], message: `"${f.label}": min length is above max length` });
        }
        if (f.minValue != null && f.maxValue != null && f.minValue > f.maxValue) {
          ctx.addIssue({ code: "custom", path: ["minValue"], message: `"${f.label}": min value is above max value` });
        }
      }),
  )
  .min(1)
  .max(50)
  .superRefine((fields, ctx) => {
    for (const key of ["name", "email"] as const) {
      if (!fields.some((f) => f.systemKey === key)) {
        ctx.addIssue({ code: "custom", message: `The built-in "${key}" field cannot be removed` });
      }
    }
  });
export type FormFieldInput = z.input<typeof formFieldsSchema>[number];

/** Turns zod issues into { "field.path": "message" } for showing next to inputs. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
