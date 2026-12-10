import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, notFound, ok, parseBody, requireAdmin } from "@/lib/api";

// PATCH /api/admin/organizations/:id { isActive } — activate / deactivate an organization.
// A deactivated organization cannot log in, and its public event pages are hidden.
export const PATCH = handle(async (req, ctx: RouteContext<"/api/admin/organizations/[id]">) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const { isActive } = await parseBody(req, z.object({ isActive: z.boolean() }));
  const exists = await prisma.organization.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound("Organization not found");
  const org = await prisma.organization.update({ where: { id }, data: { isActive }, select: { id: true, isActive: true } });
  return ok({ organization: org });
});
