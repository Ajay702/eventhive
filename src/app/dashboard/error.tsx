"use client";

import { TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-red-200 bg-white p-8 text-center">
      <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600"><TriangleAlert className="size-5" aria-hidden /></div>
      <h2 className="mt-3 text-lg font-semibold">Something went wrong</h2>
      <p className="mt-1 text-sm text-slate-500">We couldn&apos;t load this page. Please try again.</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-slate-400">Error ID: {error.digest}</p>}
      <Button className="mt-5" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
