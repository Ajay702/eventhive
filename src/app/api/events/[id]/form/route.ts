import { prisma } from "@/lib/db";
import { handle, ok, parseBody, requireOrg } from "@/lib/api";
import { getOwnedEvent, toPublicFields } from "@/lib/events";
import { CHOICE_TYPES, formFieldsSchema } from "@/lib/validation";

// PUT /api/events/:id/form — save the registration form.
// Existing fields keep their IDs (updated in place), new ones are created, missing ones deleted.
// Past registrations are unaffected because each stores a snapshot of its answers with labels.
export const PUT = handle(async (req, ctx: RouteContext<"/api/events/[id]/form">) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  await getOwnedEvent(id, org.id);
  const fields = await parseBody(req, formFieldsSchema);

  await prisma.$transaction(async (tx) => {
    const existing = await tx.formField.findMany({ where: { eventId: id }, select: { id: true, systemKey: true } });
    const existingIds = new Set(existing.map((f) => f.id));
    const keptIds = new Set(fields.map((f) => f.id).filter((x): x is string => !!x && existingIds.has(x)));

    await tx.formField.deleteMany({ where: { eventId: id, id: { notIn: [...keptIds] } } });

    for (const [position, f] of fields.entries()) {
      const systemKey = f.systemKey ?? null;
      const data = {
        label: f.label,
        // Built-in name/email must keep their type, the confirmation email relies on them
        type: systemKey === "name" ? ("SHORT_TEXT" as const) : systemKey === "email" ? ("EMAIL" as const) : f.type,
        required: systemKey === "name" || systemKey === "email" ? true : f.required,
        placeholder: f.placeholder,
        helpText: f.helpText,
        options: CHOICE_TYPES.includes(f.type) ? f.options : [],
        minLength: f.minLength ?? null,
        maxLength: f.maxLength ?? null,
        minValue: f.minValue ?? null,
        maxValue: f.maxValue ?? null,
        position,
      };
      if (f.id && keptIds.has(f.id)) {
        await tx.formField.update({ where: { id: f.id }, data });
      } else {
        await tx.formField.create({ data: { ...data, eventId: id, systemKey } });
      }
    }
  });

  const saved = await prisma.formField.findMany({ where: { eventId: id }, orderBy: { position: "asc" } });
  return ok({ fields: toPublicFields(saved) });
});
