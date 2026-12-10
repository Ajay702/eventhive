import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-link";
import { LogoutButton } from "@/components/logout-button";
import { ButtonLink, Skeleton } from "@/components/ui";
import { getCurrentOrg } from "@/lib/auth";

const MAIN_NAV = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/events", label: "Events" },
];

async function OrgBadge() {
  const org = await getCurrentOrg();
  if (!org) return null;
  return (
    <div className="flex items-center gap-2">
      {org.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={org.logoUrl} alt="" className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200" />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
          {org.name.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="hidden max-w-40 truncate text-sm font-medium text-slate-700 sm:inline">{org.name}</span>
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Logo href="/dashboard" />
          <nav className="ml-4 hidden items-center gap-1 md:flex">
            <NavLinks items={MAIN_NAV} />
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ButtonLink href="/dashboard/events/new" size="sm" className="hidden sm:inline-flex">
              ＋ New event
            </ButtonLink>
            <Suspense fallback={<Skeleton className="h-8 w-32" />}>
              <OrgBadge />
            </Suspense>
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
          <NavLinks items={[...MAIN_NAV, { href: "/dashboard/events/new", label: "New event", exact: true }]} />
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
