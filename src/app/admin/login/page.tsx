import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui";
import { LogoMark } from "@/components/logo";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-950 px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgb(59_130_246/0.25),transparent_60%)]" aria-hidden />
      <div className="relative mb-6 flex items-center gap-2 text-white">
        <LogoMark className="size-8" />
        <span className="font-semibold tracking-tight">EventHive</span>
        <span className="ml-1 inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-xs text-zinc-300">
          <ShieldCheck className="size-3" aria-hidden /> Admin
        </span>
      </div>
      <Card className="relative w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">Platform admin</h1>
        <p className="mt-1 text-sm text-zinc-500">Separate login for the platform owner.</p>
        <LoginForm endpoint="/api/admin/login" redirectTo="/admin" />
      </Card>
    </div>
  );
}
