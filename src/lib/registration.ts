import { CHOICE_TYPES, EMAIL_REGEX, PHONE_REGEX, normalizePhone, type FieldType } from "./validation";

// Pure functions shared by the public registration form (client) and the register API (server).

export type PublicField = {
  id: string;
  systemKey: string | null;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder: string | null;
  helpText: string | null;
  options: string[];
  minLength: number | null;
  maxLength: number | null;
  minValue: number | null;
  maxValue: number | null;
};

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

function isEmpty(value: AnswerValue | undefined) {
  return value === undefined || (Array.isArray(value) ? value.length === 0 : value.trim() === "");
}

/** Validates one answer. Returns an error message, or null when it is valid. */
export function validateAnswer(field: PublicField, raw: AnswerValue | undefined): string | null {
  if (raw === undefined || isEmpty(raw)) return field.required ? `${field.label} is required` : null;

  if (field.type === "CHECKBOX") {
    if (!Array.isArray(raw)) return `${field.label}: invalid selection`;
    if (raw.some((v) => !field.options.includes(v))) return `${field.label}: invalid option`;
    return null;
  }
  if (Array.isArray(raw)) return `${field.label}: invalid value`;
  const value = raw.trim();

  switch (field.type) {
    case "EMAIL":
      if (!EMAIL_REGEX.test(value)) return "Enter a valid email address";
      break;
    case "PHONE":
      if (!PHONE_REGEX.test(normalizePhone(value))) return "Enter a valid phone number (7–15 digits)";
      break;
    case "NUMBER": {
      const n = Number(value);
      if (!Number.isFinite(n)) return `${field.label} must be a number`;
      if (field.minValue != null && n < field.minValue) return `${field.label} must be at least ${field.minValue}`;
      if (field.maxValue != null && n > field.maxValue) return `${field.label} must be at most ${field.maxValue}`;
      break;
    }
    case "DATE":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) return "Enter a valid date";
      break;
    case "DROPDOWN":
    case "RADIO":
      if (!field.options.includes(value)) return `${field.label}: pick one of the options`;
      break;
    case "FILE":
      if (!value.startsWith("/api/files/")) return `${field.label}: upload failed, please try again`;
      break;
  }

  if (field.type === "SHORT_TEXT" || field.type === "LONG_TEXT") {
    const max = field.maxLength ?? (field.type === "SHORT_TEXT" ? 200 : 5000);
    if (field.minLength != null && value.length < field.minLength)
      return `${field.label} must be at least ${field.minLength} characters`;
    if (value.length > max) return `${field.label} must be at most ${max} characters`;
  }
  return null;
}

export function validateAnswers(fields: PublicField[], answers: Answers) {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const error = validateAnswer(field, answers[field.id]);
    if (error) errors[field.id] = error;
  }
  return errors;
}

/** Cleans answers into the snapshot stored on the registration. Unknown keys are dropped. */
export function snapshotAnswers(fields: PublicField[], answers: Answers) {
  return fields.map((f) => {
    let value: AnswerValue = answers[f.id] ?? (f.type === "CHECKBOX" ? [] : "");
    if (typeof value === "string") value = f.type === "PHONE" ? normalizePhone(value.trim()) : value.trim();
    return { fieldId: f.id, label: f.label, type: f.type, value };
  });
}
export type AnswerSnapshot = ReturnType<typeof snapshotAnswers>;

export function isChoice(type: FieldType) {
  return CHOICE_TYPES.includes(type);
}

// ---------------------------------------------------------------------------
// Availability: why registration is (not) possible right now
// ---------------------------------------------------------------------------

export type AvailabilityInput = {
  status: string;
  takenDown: boolean;
  registrationOpen: boolean;
  registrationStartAt: Date | string | null;
  registrationEndAt: Date | string | null;
  endAt: Date | string;
  maxRegistrations: number | null;
  totalRegistrations: number;
  categories: { id: string; quantity: number; registered: number }[];
};

export type Availability = {
  open: boolean;
  reason: string | null;
  seatsLeft: number;
  perCategory: Record<string, number>;
};

export function computeAvailability(e: AvailabilityInput, now = new Date()): Availability {
  const perCategory: Record<string, number> = {};
  for (const c of e.categories) perCategory[c.id] = Math.max(0, c.quantity - c.registered);

  const categoryLeft = Object.values(perCategory).reduce((a, b) => a + b, 0);
  const eventLeft = e.maxRegistrations == null ? Infinity : Math.max(0, e.maxRegistrations - e.totalRegistrations);
  const seatsLeft = Math.min(categoryLeft, eventLeft);
  // A category can never offer more seats than the event has left overall
  for (const id of Object.keys(perCategory)) perCategory[id] = Math.min(perCategory[id], seatsLeft);

  let reason: string | null = null;
  if (e.takenDown) reason = "This event is no longer available.";
  else if (e.status === "CANCELLED") reason = "This event has been cancelled.";
  else if (e.status !== "PUBLISHED") reason = "Registrations are not open yet.";
  else if (!e.registrationOpen) reason = "Registrations are closed.";
  else if (e.registrationStartAt && now < new Date(e.registrationStartAt)) reason = "Registrations have not opened yet.";
  else if (e.registrationEndAt && now > new Date(e.registrationEndAt)) reason = "Registrations have closed.";
  else if (now > new Date(e.endAt)) reason = "This event has ended.";
  else if (e.categories.length === 0) reason = "Tickets are not available yet.";
  else if (seatsLeft <= 0) reason = "Sold out — all seats are taken.";

  return { open: reason === null, reason, seatsLeft: Number.isFinite(seatsLeft) ? seatsLeft : 0, perCategory };
}
