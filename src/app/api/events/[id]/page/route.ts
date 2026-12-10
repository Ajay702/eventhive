import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError, handle, ok, parseBody, requireOrg } from "@/lib/api";
import { getOwnedEvent } from "@/lib/events";
import { landingPageSchema, parseSections } from "@/lib/sections";

// PUT /api/events/:id/page — save the whole landing page (settings + ordered sections) at once.
// Sections are replaced inside one transaction, so the page is never left half-saved.
export const PUT = handle(async (req, ctx: RouteContext<"/api/events/[id]/page">) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  await getOwnedEvent(id, org.id);
  const input = await parseBody(req, landingPageSchema);

  let sections;
  try {
    sections = parseSections(input.sections);
  } catch (err) {
    throw new ApiError(422, (err as Error).message);
  }

  const { sections: _ignored, ...settings } = input;
  void _ignored;

  await prisma.$transaction(async (tx) => {
    const page = await tx.landingPage.upsert({
      where: { eventId: id },
      create: { eventId: id, ...settings },
      update: settings,
    });
    await tx.pageSection.deleteMany({ where: { landingPageId: page.id } });
    await tx.pageSection.createMany({
      data: sections.map((s, position) => ({
        landingPageId: page.id,
        type: s.type,
        title: s.title,
        visible: s.visible,
        position, // array order from the builder = display order
        content: s.content as Prisma.InputJsonValue,
      })),
    });
  });

  return ok({ ok: true });
});
