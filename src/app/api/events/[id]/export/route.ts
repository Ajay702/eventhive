import { prisma } from "@/lib/db";
import { handle, requireOrg } from "@/lib/api";
import { getOwnedEvent } from "@/lib/events";
import { participantWhere, readFilters } from "@/lib/participants";
import { formatDateTime } from "@/lib/dates";
import type { AnswerSnapshot } from "@/lib/registration";

function csvCell(value: unknown) {
  let s = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  // Prevent CSV/formula injection when the file is opened in Excel / Sheets
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// GET /api/events/:id/export?q=&category=&from=&to= — participants as CSV (same filters as the table)
export const GET = handle(async (req, ctx: RouteContext<"/api/events/[id]/export">) => {
  const org = await requireOrg();
  const { id } = await ctx.params;
  const event = await getOwnedEvent(id, org.id);
  const filters = readFilters(new URL(req.url).searchParams);

  const [fields, registrations] = await Promise.all([
    prisma.formField.findMany({ where: { eventId: id }, orderBy: { position: "asc" } }),
    prisma.registration.findMany({
      where: participantWhere(id, filters),
      orderBy: { createdAt: "asc" },
      include: { ticketCategory: { select: { name: true } } },
    }),
  ]);

  // Columns: fixed info + every current form field + any older field that only exists in past answers
  const columns = fields.map((f) => ({ id: f.id, label: f.label }));
  for (const r of registrations) {
    for (const a of r.answers as AnswerSnapshot) {
      if (!columns.some((c) => c.id === a.fieldId)) columns.push({ id: a.fieldId, label: a.label });
    }
  }

  const header = ["Registration ID", "Ticket", "Registered at (IST)", ...columns.map((c) => c.label)];
  const rows = registrations.map((r) => {
    const answers = r.answers as AnswerSnapshot;
    return [
      r.code,
      r.ticketCategory.name,
      formatDateTime(r.createdAt),
      ...columns.map((c) => answers.find((a) => a.fieldId === c.id)?.value ?? ""),
    ];
  });

  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
      "Cache-Control": "no-store",
    },
  });
});
