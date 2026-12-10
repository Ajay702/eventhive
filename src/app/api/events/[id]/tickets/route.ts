import { prisma } from "@/lib/db";
import { ApiError, handle, ok, parseBody, requireOrg } from "@/lib/api";
import { categoryCounts, getOwnedEvent } from "@/lib/events";
import { ticketsSchema } from "@/lib/validation";

// PUT /api/events/:id/tickets — ticket categories, overall limit and registration window
export const PUT = handle(async (req, ctx: RouteContext<"/api/events/[id]/tickets">) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  await getOwnedEvent(id, org.id);
  const input = await parseBody(req, ticketsSchema);

  const counts = await categoryCounts(id);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const existing = await prisma.ticketCategory.findMany({ where: { eventId: id }, select: { id: true, name: true } });
  const existingIds = new Set(existing.map((c) => c.id));
  const keptIds = new Set(input.categories.map((c) => c.id).filter((x): x is string => !!x && existingIds.has(x)));

  // Guard rails: never lose or overbook existing registrations
  for (const c of existing) {
    if (!keptIds.has(c.id) && (counts[c.id] ?? 0) > 0) {
      throw new ApiError(409, `"${c.name}" already has registrations and cannot be removed`);
    }
  }
  for (const c of input.categories) {
    const registered = c.id ? (counts[c.id] ?? 0) : 0;
    if (c.quantity < registered) {
      throw new ApiError(422, `"${c.name}" already has ${registered} registrations; quantity cannot be lower`);
    }
  }
  if (input.maxRegistrations != null && input.maxRegistrations < total) {
    throw new ApiError(422, `There are already ${total} registrations; the overall limit cannot be lower`, {
      maxRegistrations: `Must be at least ${total}`,
    });
  }

  await prisma.$transaction(async (tx) => {
    await tx.ticketCategory.deleteMany({ where: { eventId: id, id: { notIn: [...keptIds] } } });
    for (const [position, c] of input.categories.entries()) {
      const data = { name: c.name, description: c.description, quantity: c.quantity, position };
      if (c.id && keptIds.has(c.id)) await tx.ticketCategory.update({ where: { id: c.id }, data });
      else await tx.ticketCategory.create({ data: { ...data, eventId: id } });
    }
    await tx.event.update({
      where: { id },
      data: {
        maxRegistrations: input.maxRegistrations,
        registrationStartAt: input.registrationStartAt ? new Date(input.registrationStartAt) : null,
        registrationEndAt: input.registrationEndAt ? new Date(input.registrationEndAt) : null,
      },
    });
  });

  return ok({ ok: true });
});
