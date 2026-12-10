import "server-only";
import type { Prisma } from "@prisma/client";
import { combineDateTime } from "./dates";

export type ParticipantFilters = { q?: string; category?: string; from?: string; to?: string };

export function readFilters(params: URLSearchParams | Record<string, string | string[] | undefined>): ParticipantFilters {
  const get = (k: string) => {
    const v = params instanceof URLSearchParams ? params.get(k) : params[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
  };
  return { q: get("q"), category: get("category"), from: get("from"), to: get("to") };
}

/** Prisma where-clause for the participants table and the CSV export (always scoped to one event). */
export function participantWhere(eventId: string, f: ParticipantFilters): Prisma.RegistrationWhereInput {
  const where: Prisma.RegistrationWhereInput = { eventId };
  if (f.q) {
    where.OR = [
      { name: { contains: f.q, mode: "insensitive" } },
      { email: { contains: f.q, mode: "insensitive" } },
      { phone: { contains: f.q.replace(/[\s\-()]/g, "") } },
      { code: { contains: f.q.toUpperCase() } },
    ];
  }
  if (f.category) where.ticketCategoryId = f.category;
  const isDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
  if (isDate(f.from) || isDate(f.to)) {
    where.createdAt = {
      ...(isDate(f.from) ? { gte: combineDateTime(f.from!, "00:00") } : {}),
      // "to" is inclusive: everything before the start of the next day
      ...(isDate(f.to) ? { lt: new Date(combineDateTime(f.to!, "00:00").getTime() + 24 * 60 * 60 * 1000) } : {}),
    };
  }
  return where;
}
