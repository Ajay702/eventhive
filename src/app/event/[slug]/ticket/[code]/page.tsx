import { CircleCheck, Download } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTicket, ticketQrSvg } from "@/lib/ticket";
import { formatDate, formatTime } from "@/lib/dates";
import type { AnswerSnapshot } from "@/lib/registration";
import { Skeleton, buttonClass } from "@/components/ui";
import { PrintButton } from "@/components/print-button";

// Confirmation page + ticket. Reachable by anyone who has the (unguessable) registration code.
export default function TicketPage({ params, searchParams }: PageProps<"/event/[slug]/ticket/[code]">) {
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <Suspense fallback={<Skeleton className="mx-auto h-[560px] max-w-xl" />}>
        {Promise.all([params, searchParams]).then(([{ slug, code }, sp]) => (
          <Ticket slug={slug} code={code} isNew={sp.new === "1"} />
        ))}
      </Suspense>
    </div>
  );
}

async function Ticket({ slug, code, isNew }: { slug: string; code: string; isNew: boolean }) {
  const reg = await getTicket(code);
  if (!reg || reg.event.slug !== slug) notFound();
  const qr = await ticketQrSvg(reg.code);
  const color = reg.event.landingPage?.primaryColor ?? "#4f46e5";
  const answers = (reg.answers as AnswerSnapshot).filter((a) => a.type !== "FILE");

  return (
    <div className="mx-auto max-w-xl">
      {isNew && (
        <div className="no-print mb-6 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60"><CircleCheck className="size-7" aria-hidden /></div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">You&apos;re registered!</h1>
          <p className="mt-1 text-slate-600">
            A confirmation email was sent to <strong>{reg.email}</strong>. Keep this ticket handy.
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
        <div className="px-6 py-4 text-white" style={{ background: color }}>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Event ticket · {reg.ticketCategory.name}</p>
          <h2 className="mt-1 text-xl font-bold">{reg.event.name}</h2>
        </div>
        {reg.event.status === "CANCELLED" && <p className="bg-red-50 px-6 py-2 text-sm font-medium text-red-700">This event has been cancelled.</p>}
        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto]">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs uppercase text-slate-500">Attendee</dt>
              <dd className="font-semibold">{reg.name}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">When</dt>
              <dd>
                {formatDate(reg.event.startAt)} · {formatTime(reg.event.startAt)} IST
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">Where</dt>
              <dd>
                {reg.event.mode === "ONLINE" ? (
                  reg.event.onlineUrl ? (
                    <a href={reg.event.onlineUrl} className="text-brand-600 underline" target="_blank" rel="noopener noreferrer">
                      Join online
                    </a>
                  ) : (
                    "Online — link will be shared by the organizer"
                  )
                ) : (
                  reg.event.venue
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">Registration ID</dt>
              <dd className="font-mono text-base font-bold">{reg.code}</dd>
            </div>
          </dl>
          <div className="flex flex-col items-center gap-2">
            <div className="h-40 w-40" dangerouslySetInnerHTML={{ __html: qr }} />
            <span className="text-xs text-slate-500">Show at entry</span>
          </div>
        </div>
        <details className="border-t border-dashed border-slate-200 px-6 py-4 text-sm">
          <summary className="cursor-pointer font-medium text-slate-700">Your registration details</summary>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            {answers.map((a) => (
              <div key={a.fieldId}>
                <dt className="text-xs text-slate-500">{a.label}</dt>
                <dd className="break-words">{Array.isArray(a.value) ? a.value.join(", ") || "—" : a.value || "—"}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>

      <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
        <a href={`/api/tickets/${reg.code}`} className={buttonClass({}, "bg-zinc-950 hover:bg-zinc-800")}>
          <Download aria-hidden /> Download ticket
        </a>
        <PrintButton />
        <Link href={`/event/${slug}`} className={buttonClass({ variant: "ghost" })}>
          Back to event
        </Link>
      </div>
    </div>
  );
}
