import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { Logo } from "@/components/logo";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4">
      <div className="mb-6 rounded-lg bg-white px-3 py-2">
        <Logo />
      </div>
      <Card className="w-full max-w-md p-6 sm:p-8">
        <h1 className="text-xl font-semibold">Platform admin</h1>
        <p className="mt-1 text-sm text-slate-500">Separate login for the platform owner.</p>
        <LoginForm endpoint="/api/admin/login" redirectTo="/admin" />
      </Card>
    </div>
  );
}
