import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Welcome back</h1>
      <p className="mt-1.5 text-sm text-zinc-500">Log in to manage your organization&apos;s events.</p>
      <LoginForm endpoint="/api/auth/login" redirectTo="/dashboard" />
      <p className="mt-8 text-center text-sm text-zinc-500">
        New here?{" "}
        <Link href="/signup" className="font-medium text-zinc-950 underline-offset-4 hover:underline">
          Register your organization
        </Link>
      </p>
    </div>
  );
}
