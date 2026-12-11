import { CalendarDays, ExternalLink, Mail, MapPin, MonitorPlay, Phone, Plus, Sparkles, Tag } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { fontCss } from "@/lib/sections";
import { formatDate, formatTime } from "@/lib/dates";
import { cn } from "@/components/ui";
import type { LandingEvent, LandingSection, LandingSettings } from "./types";

/**
 * Renders an event landing page from builder data.
 * Used by the public page, the live preview inside the builder and the full-page preview,
 * so what organizers see while editing is exactly what visitors get.
 */
export function LandingPage({
  event,
  settings,
  sections,
  registration,
  banner,
}: {
  event: LandingEvent;
  settings: LandingSettings;
  sections: LandingSection[];
  registration: ReactNode; // the registration card (real form on the public page, a mock in the builder)
  banner?: ReactNode; // optional notice at the very top (e.g. "Preview" or "Cancelled")
}) {
  const t = settings.template;
  const radius = settings.buttonStyle === "pill" ? "9999px" : settings.buttonStyle === "square" ? "4px" : "10px";
  const style = {
    "--lp-primary": settings.primaryColor,
    "--lp-accent": settings.accentColor,
    "--lp-bg": settings.backgroundColor,
    "--lp-text": settings.textColor,
    "--lp-radius": radius,
    fontFamily: fontCss(settings.fontFamily),
    background: "var(--lp-bg)",
    color: "var(--lp-text)",
  } as CSSProperties;

  const visible = sections.filter((s) => s.visible);
  const heroImage = settings.heroImageUrl || event.bannerUrl;

  return (
    <div style={style} className="@container min-h-full">
      {banner}
      <Hero event={event} settings={settings} heroImage={heroImage} />

      <div className={cn("mx-auto px-4 py-12 @2xl:px-6", t === "minimal" ? "max-w-3xl" : "max-w-6xl")}>
        <div className={cn(t === "minimal" ? "space-y-16" : "grid gap-10 @5xl:grid-cols-[1fr_380px]")}>
          <div className={cn("min-w-0", t === "minimal" ? "space-y-16" : "space-y-14")}>
            {settings.highlights.length > 0 && <Highlights items={settings.highlights} template={t} />}
            <VideoEmbed url={event.videoUrl} />
            {visible.map((s) => (
              <SectionView key={s.id} section={s} event={event} template={t} />
            ))}
          </div>
          <aside id="register" className="scroll-mt-6">
            {registration}
          </aside>
        </div>
      </div>

      <footer className="border-t border-black/5 py-8 text-center text-sm opacity-70">
        Organized by {event.organizerName} · Powered by EventHive
      </footer>
    </div>
  );
}

// ---------------------------------------------------------------------------

function CtaButton({ children, variant = "solid" }: { children: ReactNode; variant?: "solid" | "light" }) {
  return (
    <a
      href="#register"
      className="inline-flex h-12 items-center justify-center px-7 font-semibold shadow-sm transition hover:opacity-90"
      style={{
        borderRadius: "var(--lp-radius)",
        background: variant === "solid" ? "var(--lp-primary)" : "#fff",
        color: variant === "solid" ? "#fff" : "var(--lp-primary)",
      }}
    >
      {children}
    </a>
  );
}

function EventFacts({ event, light }: { event: LandingEvent; light?: boolean }) {
  const sameDay = formatDate(event.startAt) === formatDate(event.endAt);
  const when = sameDay
    ? `${formatDate(event.startAt)} · ${formatTime(event.startAt)} – ${formatTime(event.endAt)}`
    : `${formatDate(event.startAt)} – ${formatDate(event.endAt)}`;
  const chip = cn("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm", light ? "bg-white/15 text-white backdrop-blur" : "bg-black/5");
  return (
    <div className="flex flex-wrap gap-2">
      <span className={chip}>
        <CalendarDays className="size-4 opacity-70" aria-hidden /> {when}
      </span>
      <span className={chip}>
        {event.mode === "ONLINE" ? <MonitorPlay className="size-4 opacity-70" aria-hidden /> : <MapPin className="size-4 opacity-70" aria-hidden />}
        {event.mode === "ONLINE" ? "Online event" : event.venue ?? ""}
      </span>
      <span className={chip}>
        <Tag className="size-4 opacity-70" aria-hidden /> {event.category}
      </span>
    </div>
  );
}

function Hero({ event, settings, heroImage }: { event: LandingEvent; settings: LandingSettings; heroImage: string | null }) {
  const logo = event.logoUrl && (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={event.logoUrl} alt="" className="h-16 w-16 rounded-xl bg-white object-cover shadow ring-1 ring-black/5" />
  );

  if (settings.template === "modern") {
    return (
      <section className="relative overflow-hidden" style={{ background: "color-mix(in srgb, var(--lp-primary) 8%, var(--lp-bg))" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 @2xl:px-6 @5xl:grid-cols-2 @5xl:py-20">
          <div className="space-y-6">
            {logo}
            <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: "var(--lp-primary)" }}>
              {event.organizerName} presents
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight @2xl:text-5xl">{settings.heroHeading}</h1>
            {settings.heroSubheading && <p className="text-lg opacity-80">{settings.heroSubheading}</p>}
            <EventFacts event={event} />
            <CtaButton>Register now — it&apos;s free</CtaButton>
          </div>
          <div className="relative">
            <div className="absolute -right-6 -top-6 h-40 w-40 rounded-full opacity-30 blur-2xl" style={{ background: "var(--lp-accent)" }} />
            {heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={heroImage} alt="" className="relative aspect-[4/3] w-full rounded-3xl object-cover shadow-xl" />
            ) : (
              <div
                className="relative aspect-[4/3] w-full rounded-3xl shadow-xl"
                style={{ background: "linear-gradient(135deg, var(--lp-primary), var(--lp-accent))" }}
              />
            )}
          </div>
        </div>
      </section>
    );
  }

  if (settings.template === "minimal") {
    return (
      <section className="mx-auto max-w-3xl px-4 pt-16 @2xl:px-6 @2xl:pt-24">
        {logo}
        <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight @2xl:text-6xl">{settings.heroHeading}</h1>
        {settings.heroSubheading && <p className="mt-5 text-xl opacity-75">{settings.heroSubheading}</p>}
        <div className="mt-6">
          <EventFacts event={event} />
        </div>
        <div className="mt-8 h-1 w-24 rounded-full" style={{ background: "var(--lp-accent)" }} />
        <div className="mt-8">
          <CtaButton>Register now</CtaButton>
        </div>
        {heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImage} alt="" className="mt-12 aspect-[2/1] w-full rounded-2xl object-cover" />
        )}
      </section>
    );
  }

  // classic
  return (
    <section className="relative flex min-h-[460px] items-center justify-center overflow-hidden text-center text-white">
      {heroImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, var(--lp-primary), var(--lp-accent))" }} />
      )}
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative mx-auto max-w-4xl space-y-6 px-4 py-20">
        {logo && <div className="flex justify-center">{logo}</div>}
        <h1 className="text-4xl font-bold leading-tight tracking-tight @2xl:text-6xl">{settings.heroHeading}</h1>
        {settings.heroSubheading && <p className="mx-auto max-w-2xl text-lg text-white/85">{settings.heroSubheading}</p>}
        <div className="flex justify-center">
          <EventFacts event={event} light />
        </div>
        <CtaButton variant="light">Register now</CtaButton>
      </div>
    </section>
  );
}

function Highlights({ items, template }: { items: string[]; template: LandingSettings["template"] }) {
  return (
    <div className={cn("grid gap-3", template === "minimal" ? "@2xl:grid-cols-2" : "@2xl:grid-cols-2 @7xl:grid-cols-4")}>
      {items.map((h, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-xl p-4 text-sm font-medium"
          style={{ background: "color-mix(in srgb, var(--lp-accent) 12%, transparent)" }}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white" style={{ background: "var(--lp-accent)" }}>
            <Sparkles className="size-3.5" aria-hidden />
          </span>
          {h}
        </div>
      ))}
    </div>
  );
}

function youtubeEmbed(url: string | null) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  const v = url.match(/vimeo\.com\/(\d+)/);
  if (v) return `https://player.vimeo.com/video/${v[1]}`;
  return null;
}

function VideoEmbed({ url }: { url: string | null }) {
  const embed = youtubeEmbed(url);
  if (!url) return null;
  if (!embed) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block font-medium underline" style={{ color: "var(--lp-primary)" }}>
        ▶ Watch the promo video
      </a>
    );
  }
  return (
    <div className="aspect-video overflow-hidden rounded-2xl shadow-lg">
      <iframe src={embed} title="Promotional video" className="h-full w-full" allow="encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  );
}

function SectionShell({ id, title, children, template }: { id: string; title: string; children: ReactNode; template: LandingSettings["template"] }) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className={cn("mb-6 font-bold tracking-tight", template === "minimal" ? "text-2xl" : "text-3xl")}>
        {title}
        <span className="mt-2 block h-1 w-12 rounded-full" style={{ background: "var(--lp-primary)" }} />
      </h2>
      {children}
    </section>
  );
}

const card = "rounded-2xl p-5 ring-1 ring-black/5";
const cardStyle: CSSProperties = { background: "color-mix(in srgb, var(--lp-text) 3%, var(--lp-bg))" };

function initials(name: string) {
  return name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function SectionView({ section, event, template }: { section: LandingSection; event: LandingEvent; template: LandingSettings["template"] }) {
  const c = section.content ?? {};
  const id = `section-${section.type.toLowerCase()}`;
  const shell = (children: ReactNode) => (
    <SectionShell id={id} title={section.title} template={template}>
      {children}
    </SectionShell>
  );

  switch (section.type) {
    case "ABOUT":
      return shell(
        <div className="space-y-6">
          <div className="space-y-4 text-lg leading-relaxed opacity-90">
            {String(c.body || event.description)
              .split(/\n{2,}/)
              .map((p: string, i: number) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))}
          </div>
          {c.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.image} alt="" className="w-full rounded-2xl object-cover" />
          )}
        </div>,
      );

    case "SCHEDULE": {
      const items: { time: string; title: string; description?: string }[] = c.items ?? [];
      if (!items.length) return shell(<Empty text="The schedule will be announced soon." />);
      return shell(
        <ol className="relative space-y-6 border-l-2 pl-6" style={{ borderColor: "color-mix(in srgb, var(--lp-primary) 30%, transparent)" }}>
          {items.map((it, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full ring-4" style={{ background: "var(--lp-primary)", ["--tw-ring-color" as string]: "var(--lp-bg)" }} />
              <p className="text-sm font-semibold" style={{ color: "var(--lp-primary)" }}>{it.time}</p>
              <p className="text-lg font-semibold">{it.title}</p>
              {it.description && <p className="opacity-75">{it.description}</p>}
            </li>
          ))}
        </ol>,
      );
    }

    case "SPEAKERS": {
      const items: { name: string; role?: string; bio?: string; photo?: string }[] = c.items ?? [];
      if (!items.length) return shell(<Empty text="Speakers will be announced soon." />);
      return shell(
        <div className="grid gap-5 @2xl:grid-cols-2 @7xl:grid-cols-3">
          {items.map((s, i) => (
            <div key={i} className={cn(card, "text-center")} style={cardStyle}>
              {s.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.photo} alt={s.name} className="mx-auto h-24 w-24 rounded-full object-cover" />
              ) : (
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold text-white" style={{ background: "linear-gradient(135deg, var(--lp-primary), var(--lp-accent))" }}>
                  {initials(s.name || "?")}
                </div>
              )}
              <p className="mt-4 text-lg font-semibold">{s.name}</p>
              {s.role && <p className="text-sm font-medium" style={{ color: "var(--lp-primary)" }}>{s.role}</p>}
              {s.bio && <p className="mt-2 text-sm opacity-75">{s.bio}</p>}
            </div>
          ))}
        </div>,
      );
    }

    case "SPONSORS": {
      const items: { name: string; tier?: string; logo?: string; url?: string }[] = c.items ?? [];
      if (!items.length) return shell(<Empty text="Interested in sponsoring? Get in touch!" />);
      return shell(
        <div className="grid grid-cols-2 gap-4 @2xl:grid-cols-3">
          {items.map((s, i) => {
            const inner = (
              <div className={cn(card, "flex h-full flex-col items-center justify-center gap-2 text-center")} style={cardStyle}>
                {s.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logo} alt={s.name} className="h-14 max-w-full object-contain" />
                ) : (
                  <span className="text-xl font-bold">{s.name}</span>
                )}
                {s.tier && <span className="text-xs font-semibold uppercase tracking-wide opacity-60">{s.tier}</span>}
              </div>
            );
            return s.url ? (
              <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="transition hover:opacity-80">
                {inner}
              </a>
            ) : (
              <div key={i}>{inner}</div>
            );
          })}
        </div>,
      );
    }

    case "VENUE": {
      const address = c.address || event.venue;
      if (event.mode === "ONLINE" && !address) {
        return shell(<p className="flex items-center gap-2 text-lg opacity-85"><MonitorPlay className="size-5" aria-hidden /> This is an online event. The joining link is shared in your confirmation email.</p>);
      }
      const mapUrl = c.mapUrl || (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : null);
      return shell(
        <div className={cn(card, "space-y-3")} style={cardStyle}>
          {address && (
            <p className="flex items-start gap-2 text-lg font-medium">
              <MapPin className="mt-1 size-5 shrink-0" style={{ color: "var(--lp-primary)" }} aria-hidden /> {address}
            </p>
          )}
          {c.directions && <p className="opacity-80">{c.directions}</p>}
          {mapUrl && (
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline" style={{ color: "var(--lp-primary)" }}>
              Open in Google Maps <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
        </div>,
      );
    }

    case "FAQ": {
      const items: { question: string; answer: string }[] = c.items ?? [];
      if (!items.length) return shell(<Empty text="Questions? Contact the organizer." />);
      return shell(
        <div className="space-y-3">
          {items.map((f, i) => (
            <details key={i} className={cn(card, "group")} style={cardStyle}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.question}
                <Plus className="size-5 shrink-0 transition group-open:rotate-45" style={{ color: "var(--lp-primary)" }} aria-hidden />
              </summary>
              <p className="mt-3 whitespace-pre-line opacity-80">{f.answer}</p>
            </details>
          ))}
        </div>,
      );
    }

    case "CONTACT": {
      const email = c.email || event.contactEmail;
      const phone = c.phone || event.contactPhone;
      return shell(
        <div className={cn(card, "space-y-2")} style={cardStyle}>
          <p className="font-semibold">{event.organizerName}</p>
          {email && (
            <p className="flex items-center gap-2">
              <Mail className="size-4 opacity-60" aria-hidden /> <a href={`mailto:${email}`} className="underline">{email}</a>
            </p>
          )}
          {phone && (
            <p className="flex items-center gap-2">
              <Phone className="size-4 opacity-60" aria-hidden /> <a href={`tel:${phone}`} className="underline">{phone}</a>
            </p>
          )}
          {c.note && <p className="pt-2 opacity-75">{c.note}</p>}
        </div>,
      );
    }

    case "GALLERY": {
      const images: string[] = c.images?.length ? c.images : event.images;
      if (!images.length) return null;
      return shell(
        <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-3">
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" className="aspect-square w-full rounded-xl object-cover" />
          ))}
        </div>,
      );
    }
  }
}

function Empty({ text }: { text: string }) {
  return <p className="opacity-60">{text}</p>;
}
