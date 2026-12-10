import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError, handle, ok, parseBody } from "@/lib/api";
import { getPublicEvent, toPublicFields } from "@/lib/events";
import { computeAvailability, snapshotAnswers, validateAnswers } from "@/lib/registration";
import { registrationCode } from "@/lib/ids";
import { sendRegistrationEmail } from "@/lib/email";

const bodySchema = z.object({
  ticketCategoryId: z.string().min(1, "Pick a ticket category"),
  answers: z.record(z.string(), z.union([z.string().max(10000), z.array(z.string().max(500)).max(50)])),
});

// POST /api/public/events/:slug/register — no login required
export const POST = handle(async (req, ctx: RouteContext<"/api/public/events/[slug]/register">) => {
  const { slug } = await ctx.params;
  const { ticketCategoryId, answers } = await parseBody(req, bodySchema);

  const loaded = await getPublicEvent(slug);
  if (!loaded) throw new ApiError(404, "Event not found");
  const { event, availability } = loaded;
  if (!availability.open) throw new ApiError(409, availability.reason ?? "Registrations are closed");

  const category = event.ticketCategories.find((c) => c.id === ticketCategoryId);
  if (!category) throw new ApiError(422, "Pick a valid ticket category", { ticketCategoryId: "Pick a ticket category" });

  // Same validation the browser ran — never trust the client
  const fields = toPublicFields(event.formFields);
  const errors = validateAnswers(fields, answers);
  if (Object.keys(errors).length) throw new ApiError(422, "Please fix the highlighted fields", errors);

  const snapshot = snapshotAnswers(fields, answers);
  const valueOf = (key: string) => {
    const field = fields.find((f) => f.systemKey === key);
    const v = snapshot.find((s) => s.fieldId === field?.id)?.value;
    return typeof v === "string" && v ? v : null;
  };
  const name = valueOf("name")!;
  const email = valueOf("email")!.toLowerCase();
  const phone = valueOf("phone");

  const registration = await prisma.$transaction(
    async (tx) => {
      // Lock the event row: concurrent registrations for the same event wait here one by one,
      // so the seat counts below can't be read by two requests at the same time (no overbooking).
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${event.id} FOR UPDATE`;

      const duplicate = await tx.registration.findFirst({ where: { eventId: event.id, email }, select: { id: true } });
      if (duplicate) throw new ApiError(409, "This email is already registered for this event", { email: "Already registered" });

      const grouped = await tx.registration.groupBy({ by: ["ticketCategoryId"], where: { eventId: event.id }, _count: { _all: true } });
      const counts = Object.fromEntries(grouped.map((g) => [g.ticketCategoryId, g._count._all]));
      const fresh = computeAvailability({
        ...event,
        totalRegistrations: grouped.reduce((a, g) => a + g._count._all, 0),
        categories: event.ticketCategories.map((c) => ({ id: c.id, quantity: c.quantity, registered: counts[c.id] ?? 0 })),
      });
      if (!fresh.open) throw new ApiError(409, fresh.reason ?? "Registrations are closed");
      if ((fresh.perCategory[category.id] ?? 0) <= 0) throw new ApiError(409, `"${category.name}" is sold out`);

      return tx.registration.create({
        data: {
          code: registrationCode(),
          eventId: event.id,
          ticketCategoryId: category.id,
          name,
          email,
          phone,
          answers: snapshot as unknown as Prisma.InputJsonValue,
        },
        select: { code: true },
      });
    },
    { timeout: 10_000 },
  );

  // Email failure must not undo a successful registration; the ticket page is always available.
  const appUrl = process.env.APP_URL || new URL(req.url).origin;
  sendRegistrationEmail({
    to: email,
    name,
    code: registration.code,
    ticketName: category.name,
    event,
    ticketUrl: `${appUrl}/event/${event.slug}/ticket/${registration.code}`,
  }).catch((err) => console.error("Failed to send confirmation email", err));

  return ok({ code: registration.code }, 201);
});
