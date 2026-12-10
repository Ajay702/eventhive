import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Logo href="/admin" />
          <Badge color="red">Admin</Badge>
          <div className="ml-auto">
            <LogoutButton redirectTo="/admin/login" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
