import { z } from "zod";
import { prisma } from "@/lib/db";
import { ApiError, handle, ok, parseBody, requireOrg } from "@/lib/api";
import { getOwnedEvent } from "@/lib/events";

const actionSchema = z.object({
  action: z.enum(["publish", "unpublish", "close-registrations", "open-registrations", "cancel"]),
});

// POST /api/events/:id/status { action }
export const POST = handle(async (req, ctx: RouteContext<"/api/events/[id]/status">) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  const event = await getOwnedEvent(id, org.id);
  const { action } = await parseBody(req, actionSchema);

  if (event.status === "CANCELLED" && action !== "cancel") {
    throw new ApiError(409, "This event was cancelled and can no longer be changed");
  }

  const data = {
    publish: { status: "PUBLISHED" as const },
    unpublish: { status: "DRAFT" as const },
    "close-registrations": { registrationOpen: false },
    "open-registrations": { registrationOpen: true },
    cancel: { status: "CANCELLED" as const, registrationOpen: false },
  }[action];

  const updated = await prisma.event.update({
    where: { id },
    data,
    select: { status: true, registrationOpen: true },
  });
  return ok({ event: updated });
});
