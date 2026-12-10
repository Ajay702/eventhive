import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/dates";
import { Logo } from "@/components/logo";
import { ButtonLink, Card, Skeleton } from "@/components/ui";

const FEATURES = [
  { icon: "🎨", title: "No-code landing pages", text: "Pick a template, add sections, reorder by drag-and-drop, set colours and fonts." },
  { icon: "📝", title: "Custom registration forms", text: "Choose exactly what to collect: text, dropdowns, checkboxes, dates, files and more." },
  { icon: "🎟️", title: "Tickets & capacity", text: "Multiple free ticket categories with seat limits and registration windows." },
  { icon: "📊", title: "Participant dashboard", text: "Search, filter and export registrations to CSV. Track sign-ups over time." },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-2">
          <ButtonLink href="/login" variant="ghost" size="sm">
            Log in
          </ButtonLink>
          <ButtonLink href="/signup" size="sm">
            Get started
          </ButtonLink>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-20">
        <p className="mx-auto w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">Free event registration platform</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
          Launch your event page in <span className="text-brand-600">minutes</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          Create the event, design a beautiful landing page, build the registration form and share one link. Manage every participant from a single dashboard.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/signup" size="lg">
            Register your organization
          </ButtonLink>
          <ButtonLink href="#events" size="lg" variant="secondary">
            Browse events
          </ButtonLink>
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6">
              <div className="text-2xl">{f.icon}</div>
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="events" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">Upcoming events</h2>
        <Suspense fallback={<div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-64" />)}</div>}>
          <UpcomingEvents />
        </Suspense>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        EventHive · <Link href="/admin/login" className="hover:underline">Admin</Link>
      </footer>
    </div>
  );
}

async function UpcomingEvents() {
  await connection(); // render per request (the list depends on the current time)
  const events = await prisma.event.findMany({
    where: { status: "PUBLISHED", takenDown: false, endAt: { gte: new Date() }, organization: { isActive: true } },
    orderBy: { startAt: "asc" },
    take: 9,
    include: { organization: { select: { name: true } } },
  });
  if (events.length === 0) return <p className="mt-6 text-slate-500">No public events right now — check back soon.</p>;
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((e) => (
        <Link key={e.id} href={`/event/${e.slug}`} className="group">
          <Card className="overflow-hidden transition group-hover:shadow-md">
            <div className="aspect-[3/1] bg-gradient-to-br from-brand-500 to-amber-400">
              {e.bannerUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.bannerUrl} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{e.category}</p>
              <h3 className="mt-1 font-semibold text-slate-900 group-hover:text-brand-700">{e.name}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {formatDate(e.startAt)} · {e.mode === "ONLINE" ? "Online" : e.venue}
              </p>
              <p className="mt-2 text-xs text-slate-400">by {e.organization.name}</p>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
