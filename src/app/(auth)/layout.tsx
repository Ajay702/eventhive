import { CalendarCheck2, LayoutTemplate, QrCode, Users } from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";
import { STOCK } from "@/lib/stock-images";

const POINTS = [
  { icon: LayoutTemplate, text: "Design a landing page with templates and drag-and-drop sections" },
  { icon: CalendarCheck2, text: "Build the registration form and ticket types your event needs" },
  { icon: QrCode, text: "Participants get a QR ticket and a confirmation email" },
  { icon: Users, text: "Search, filter and export every registration" },
];

/** Split screen: the form on the left, a product panel on the right (large screens). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-xs text-zinc-400">© EventHive</p>
      </div>
      <div className="relative hidden overflow-hidden bg-zinc-950 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={STOCK.conferenceCrowd} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/30" aria-hidden />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(59_130_246/0.3),transparent_55%),radial-gradient(circle_at_80%_80%,rgb(16_185_129/0.15),transparent_50%)]" aria-hidden />
        <div className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:22px_22px]" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-12">
          <LogoMark className="size-9" />
          <div>
            <h2 className="max-w-md text-3xl font-semibold tracking-tight text-white">
              Everything you need to run a <span className="font-serif text-[1.1em] font-normal italic tracking-normal">great event.</span>
            </h2>
            <ul className="mt-8 space-y-4">
              {POINTS.map((p) => (
                <li key={p.text} className="flex items-start gap-3 text-sm text-zinc-300">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-brand-300">
                    <p.icon className="size-4" aria-hidden />
                  </span>
                  <span className="pt-1.5">{p.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur" aria-hidden>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Registrations this week</span>
              <span className="rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-emerald-300">Open</span>
            </div>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {[30, 45, 38, 60, 52, 75, 90].map((h, i) => (
                <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-brand-500/70 to-sky-300/80" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
