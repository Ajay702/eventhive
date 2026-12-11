import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarDays,
  Check,
  LayoutTemplate,
  ListChecks,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/dates";
import { STOCK } from "@/lib/stock-images";
import { Logo } from "@/components/logo";
import { ButtonLink, Card, Skeleton } from "@/components/ui";

const FEATURES = [
  { icon: LayoutTemplate, title: "No-code landing pages", text: "Three templates, drag-and-drop sections, your colours and fonts, with a live desktop and mobile preview." },
  { icon: ListChecks, title: "Custom registration forms", text: "Text, dropdowns, checkboxes, dates, numbers and file uploads, each with its own validation rules." },
  { icon: Ticket, title: "Tickets & capacity", text: "Free ticket categories with seat limits, an overall cap and a registration window." },
  { icon: Users, title: "Participant management", text: "Search, filter and inspect every registration, then export the list to CSV." },
  { icon: QrCode, title: "QR tickets & email", text: "Each participant gets a unique registration ID, a QR ticket and a confirmation email." },
  { icon: ShieldCheck, title: "Safe by default", text: "Hashed passwords, server-side access checks and no overbooking, even under load." },
];

const USE_CASES = [
  { title: "Conferences & tech fests", text: "Talks, schedules and speaker line-ups", image: STOCK.speakerOnStage, alt: "Speaker on stage in front of a large audience" },
  { title: "Hackathons", text: "Teams, mentors and seat limits", image: STOCK.hackathonTables, alt: "People working on laptops at long tables" },
  { title: "Workshops", text: "Small groups, custom questions", image: STOCK.laptopsTogether, alt: "Participants using laptops together" },
  { title: "Cultural nights & concerts", text: "Big audiences, multiple ticket types", image: STOCK.concertNight, alt: "Crowd at a concert at night" },
];

const STEPS = [
  { title: "Create the event", text: "Name, date, venue or meeting link, organizer details and media in a four-step wizard." },
  { title: "Design and publish", text: "Build the landing page and form, set ticket types, then publish one shareable link." },
  { title: "Manage registrations", text: "Watch sign-ups come in, search participants, and export them whenever you need." },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-1">
            <a href="#features" className="hidden rounded-md px-3 py-1.5 text-sm text-zinc-600 hover:text-zinc-950 sm:block">
              Features
            </a>
            <a href="#events" className="hidden rounded-md px-3 py-1.5 text-sm text-zinc-600 hover:text-zinc-950 sm:block">
              Events
            </a>
            <ButtonLink href="/login" variant="ghost" size="sm">
              Log in
            </ButtonLink>
            <ButtonLink href="/signup" size="sm">
              Get started
            </ButtonLink>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" aria-hidden />
        <div
          className="absolute left-1/2 top-[-12rem] h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-sky-100/70 via-brand-100/50 to-emerald-50/60 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 text-center sm:px-6 sm:pt-24">
          <Link
            href="/signup"
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 py-1 pl-1 pr-3 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur transition hover:border-zinc-300"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2 py-0.5 text-white">
              <Sparkles className="size-3" aria-hidden /> Free
            </span>
            Event registration for clubs, colleges and communities
            <ArrowRight className="size-3.5 text-zinc-400" aria-hidden />
          </Link>
          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight text-zinc-950 sm:text-6xl">
            Launch your event page{" "}
            <span className="font-serif text-[1.08em] font-normal italic tracking-normal text-brand-600">in minutes</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-zinc-600">
            Create the event, design a beautiful landing page, build the registration form and share one link. Manage every participant from a single dashboard.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/signup" size="lg">
              Register your organization <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink href="#events" size="lg" variant="secondary">
              Browse events
            </ButtonLink>
          </div>
          <p className="mt-4 flex items-center justify-center gap-4 text-xs text-zinc-500">
            {["No credit card", "Unlimited events", "CSV export"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1">
                <Check className="size-3.5 text-emerald-600" aria-hidden /> {t}
              </span>
            ))}
          </p>

          <ProductPreview />
        </div>
      </section>

      {/* Use cases: real photos */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <p className="text-center text-sm font-medium text-zinc-500">Made for every kind of event</p>
        <div className="mt-6 grid auto-rows-[180px] grid-cols-2 gap-3 md:grid-cols-4">
          {USE_CASES.map((u, i) => (
            <figure
              key={u.title}
              className={`group relative overflow-hidden rounded-2xl bg-zinc-100 ${i === 0 ? "col-span-2 row-span-2" : ""} ${i === 3 ? "col-span-2" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.image} alt={u.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" aria-hidden />
              <figcaption className="absolute bottom-4 left-4 right-4 text-white">
                <p className="font-semibold tracking-tight">{u.title}</p>
                <p className="text-xs text-white/75">{u.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-zinc-100 bg-zinc-50/60 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-medium text-brand-600">Everything in one place</p>
          <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight text-zinc-950">From first idea to a full room</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white p-6">
                <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-brand-600 shadow-xs">
                  <f.icon className="size-[18px]" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold tracking-tight text-zinc-950">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{f.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="relative">
                <span className="font-mono text-xs font-medium text-zinc-400">0{i + 1}</span>
                <h3 className="mt-2 font-semibold tracking-tight text-zinc-950">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public events */}
      <section id="events" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">Happening soon</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Upcoming events</h2>
          </div>
        </div>
        <Suspense
          fallback={
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-72 rounded-xl" />
              ))}
            </div>
          }
        >
          <UpcomingEvents />
        </Suspense>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-zinc-950 px-8 py-14 text-center">
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent"
            aria-hidden
          />
          <div className="absolute left-1/2 top-0 h-40 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/25 blur-3xl" aria-hidden />
          <h2 className="relative text-3xl font-semibold tracking-tight text-white">
            Your next event <span className="font-serif text-[1.1em] font-normal italic tracking-normal">starts here</span>
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-zinc-400">Set up your organization in under a minute. It&apos;s free.</p>
          <div className="relative mt-7 flex justify-center gap-3">
            <ButtonLink href="/signup" size="lg" className="bg-white text-zinc-950 hover:bg-zinc-100">
              Get started <ArrowRight aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-zinc-500 sm:px-6">
          <Logo />
          <div className="flex gap-5">
            <Link href="/login" className="hover:text-zinc-900">Organizer login</Link>
            <Link href="/admin/login" className="hover:text-zinc-900">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** A static, stylized picture of the dashboard, drawn with HTML (no screenshot to go stale). */
function ProductPreview() {
  const bars = [28, 42, 35, 58, 49, 72, 64, 86, 78, 95];
  return (
    <div className="relative mx-auto mt-16 max-w-5xl">
      <div className="absolute -inset-4 rounded-[28px] bg-gradient-to-b from-brand-100/70 to-transparent blur-2xl" aria-hidden />
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left shadow-elevated" aria-hidden>
        <div className="flex items-center gap-1.5 border-b border-zinc-100 bg-zinc-50 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="mx-auto rounded-md border border-zinc-200 bg-white px-3 py-0.5 font-mono text-[11px] text-zinc-500">eventhive.app/dashboard</span>
        </div>
        <div className="grid grid-cols-[180px_1fr] max-sm:grid-cols-1">
          <div className="space-y-1 border-r border-zinc-100 p-3 max-sm:hidden">
            {["Overview", "Events", "Participants", "Landing page", "Tickets"].map((t, i) => (
              <div key={t} className={`rounded-md px-2.5 py-1.5 text-xs ${i === 0 ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-500"}`}>
                {t}
              </div>
            ))}
          </div>
          <div className="p-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                ["Registrations", "1,284", "+18%"],
                ["Active events", "6", "+2"],
                ["Seats left", "316", "of 1,600"],
              ].map(([l, v, h]) => (
                <div key={l} className="rounded-lg border border-zinc-200 p-3">
                  <p className="text-[11px] text-zinc-500">{l}</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight">{v}</p>
                  <p className="text-[11px] text-emerald-600">{h}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-zinc-200 p-3">
              <p className="text-[11px] font-medium text-zinc-500">Registrations over time</p>
              <div className="mt-3 flex h-28 items-end gap-2">
                {bars.map((h, i) => (
                  <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-600 to-sky-400" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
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
  if (events.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
        No public events right now. Check back soon.
      </div>
    );
  }
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((e) => (
        <Link key={e.id} href={`/event/${e.slug}`} className="group">
          <Card className="h-full overflow-hidden transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-elevated">
            <div className="relative aspect-[2/1] overflow-hidden bg-gradient-to-br from-brand-500 via-sky-500 to-emerald-400">
              {e.bannerUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.bannerUrl} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
              )}
              <span className="absolute left-3 top-3 rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-medium text-zinc-800 shadow-xs backdrop-blur">
                {e.category}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-semibold tracking-tight text-zinc-950 group-hover:text-brand-700">{e.name}</h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-600">
                <CalendarDays className="size-3.5 text-zinc-400" aria-hidden /> {formatDate(e.startAt)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-zinc-600">
                <MapPin className="size-3.5 shrink-0 text-zinc-400" aria-hidden /> {e.mode === "ONLINE" ? "Online" : e.venue}
              </p>
              <p className="mt-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500">by {e.organization.name}</p>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
