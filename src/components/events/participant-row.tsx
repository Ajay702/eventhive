"use client";

import { Fragment, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { AnswerSnapshot } from "@/lib/registration";
import { Avatar } from "@/components/avatar";
import { Badge, cn } from "@/components/ui";

/** Table row that expands to show every submitted field. */
export function ParticipantRow({
  p,
}: {
  p: { id: string; code: string; name: string; email: string; phone: string | null; ticket: string; registeredAt: string; answers: AnswerSnapshot };
}) {
  const [open, setOpen] = useState(false);
  return (
    <Fragment>
      <tr className={cn("cursor-pointer transition-colors hover:bg-slate-50/70", open && "bg-slate-50/70")} onClick={() => setOpen(!open)}>
        <td className="px-5 py-3">
          <div className="flex items-center gap-3">
            <Avatar name={p.name} />
            <div>
              <p className="font-medium text-slate-900">{p.name}</p>
              <p className="font-mono text-xs text-slate-400">{p.code}</p>
            </div>
          </div>
        </td>
        <td className="px-5 py-3 text-slate-600">
          <p>{p.email}</p>
          {p.phone && <p className="text-xs text-slate-400">{p.phone}</p>}
        </td>
        <td className="px-5 py-3">
          <Badge color="blue">{p.ticket}</Badge>
        </td>
        <td className="whitespace-nowrap px-5 py-3 text-slate-600">{p.registeredAt}</td>
        <td className="px-5 py-3 text-right">
          <button type="button" className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-950" aria-expanded={open}>
            {open ? "Hide" : "View"}
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-slate-50/70">
          <td colSpan={5} className="px-5 py-4">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {p.answers.map((a) => (
                <div key={a.fieldId}>
                  <dt className="text-xs font-medium text-slate-500">{a.label}</dt>
                  <dd className="mt-0.5 break-words text-slate-900">
                    {a.type === "FILE" && typeof a.value === "string" && a.value ? (
                      <a href={a.value} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">
                        View file
                      </a>
                    ) : Array.isArray(a.value) ? (
                      a.value.join(", ") || "—"
                    ) : (
                      a.value || "—"
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </td>
        </tr>
      )}
    </Fragment>
  );
}
