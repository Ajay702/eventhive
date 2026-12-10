import { prisma } from "@/lib/db";
import { handle, ok, parseBody, requireOrg } from "@/lib/api";
import { eventSchema } from "@/lib/validation";
import { defaultEventChildren, uniqueSlug } from "@/lib/events";
import { eventDataFromInput } from "./shared";

// GET /api/events — the logged-in organization's events
export const GET = handle(async () => {
  const org = await requireOrg();
  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { startAt: "desc" },
    include: { _count: { select: { registrations: true } } },
  });
  return ok({ events });
});

// POST /api/events — create an event with a default landing page, form and ticket
export const POST = handle(async (req) => {
  const org = await requireOrg();
  const input = await parseBody(req, eventSchema);
  const data = eventDataFromInput(input);

  const event = await prisma.event.create({
    data: {
      ...data,
      organizationId: org.id,
      slug: await uniqueSlug(input.name),
      ...defaultEventChildren(data),
    },
    select: { id: true, slug: true },
  });
  return ok({ event }, 201);
});
