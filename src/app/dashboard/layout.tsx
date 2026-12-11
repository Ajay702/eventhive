import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-link";
import { LogoutButton } from "@/components/logout-button";
import { ButtonLink, Skeleton } from "@/components/ui";
import { getCurrentOrg } from "@/lib/auth";

const MAIN_NAV = [
  { href: "/dashboard", label: "Overview", exact: true, icon: "overview" as const },
  { href: "/dashboard/events", label: "Events", icon: "events" as const },
];

async function OrgCard() {
  const org = await getCurrentOrg();
  if (!org) return null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {org.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={org.logoUrl} alt="" className="size-8 rounded-lg object-cover ring-1 ring-zinc-200" />
      ) : (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-100 to-brand-200 text-sm font-semibold text-brand-700">
          {org.name.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-zinc-900">{org.name}</p>
        <p className="truncate text-xs text-zinc-500">{org.email}</p>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar (large screens) */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-zinc-200/80 bg-zinc-50 px-3 py-4 lg:flex">
        <div className="px-2">
          <Logo href="/dashboard" />
        </div>
        <ButtonLink href="/dashboard/events/new" className="mx-1 mt-6 justify-start" size="sm">
          <Plus aria-hidden /> New event
        </ButtonLink>
        <p className="mt-6 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">Workspace</p>
        <nav className="mt-2 flex flex-col gap-0.5">
          <NavLinks items={MAIN_NAV} variant="sidebar" />
        </nav>
        <div className="mt-auto space-y-2 border-t border-zinc-200/80 px-1 pt-4">
          <Suspense fallback={<Skeleton className="h-9 w-full" />}>
            <OrgCard />
          </Suspense>
          <LogoutButton className="w-full justify-start px-2" />
        </div>
      </aside>

      {/* Top bar (small screens) */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4">
          <Logo href="/dashboard" />
          <div className="ml-auto flex items-center gap-1">
            <ButtonLink href="/dashboard/events/new" size="sm">
              <Plus aria-hidden /> New
            </ButtonLink>
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
          <NavLinks items={MAIN_NAV} />
        </nav>
      </header>

      <main className="min-w-0 bg-white lg:my-2 lg:mr-2 lg:rounded-xl lg:border lg:border-zinc-200/80 lg:shadow-card">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
