import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, notFound, ok, parseBody, requireAdmin } from "@/lib/api";

const schema = z.object({
  takenDown: z.boolean(),
  reason: z.string().trim().max(500).optional(),
});

// PATCH /api/admin/events/:id { takenDown, reason } — take down (or restore) an inappropriate event
export const PATCH = handle(async (req, ctx: RouteContext<"/api/admin/events/[id]">) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const { takenDown, reason } = await parseBody(req, schema);
  const exists = await prisma.event.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound("Event not found");
  const event = await prisma.event.update({
    where: { id },
    data: { takenDown, takedownReason: takenDown ? reason || "Violates platform guidelines" : null },
    select: { id: true, takenDown: true },
  });
  return ok({ event });
});
