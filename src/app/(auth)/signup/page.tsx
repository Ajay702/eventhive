import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "Register your organization" };

export default function SignupPage() {
  return (
    <Card className="p-6 sm:p-8">
      <h1 className="text-xl font-semibold">Register your organization</h1>
      <p className="mt-1 text-sm text-slate-500">Create events, publish pages and collect registrations — free.</p>
      <SignupForm />
      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </Card>
  );
}
