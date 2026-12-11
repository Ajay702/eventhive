import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "Register your organization" };

export default function SignupPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Register your organization</h1>
      <p className="mt-1.5 text-sm text-zinc-500">Create events, publish pages and collect registrations. Free.</p>
      <SignupForm />
      <p className="mt-8 text-center text-sm text-zinc-500">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-zinc-950 underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
