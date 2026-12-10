import { prisma } from "@/lib/db";
import { handle, ok, parseBody, requireOrg } from "@/lib/api";
import { eventSchema } from "@/lib/validation";
import { getOwnedEvent } from "@/lib/events";
import { eventDataFromInput } from "../shared";

type Ctx = RouteContext<"/api/events/[id]">;

// PATCH /api/events/:id — edit event details. The public slug is kept so shared links keep working.
export const PATCH = handle(async (req, ctx: Ctx) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  await getOwnedEvent(id, org.id);
  const input = await parseBody(req, eventSchema);

  const event = await prisma.event.update({ where: { id }, data: eventDataFromInput(input), select: { id: true } });
  return ok({ event });
});

// DELETE /api/events/:id — permanently deletes the event and its registrations
export const DELETE = handle(async (_req, ctx: Ctx) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  await getOwnedEvent(id, org.id);
  await prisma.event.delete({ where: { id } });
  return ok({ ok: true });
});
