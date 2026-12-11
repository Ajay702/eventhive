import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export default function EventNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-xs"><SearchX className="size-5" aria-hidden /></div>
      <h1 className="mt-4 text-2xl font-semibold">Event not found</h1>
      <p className="mt-2 max-w-md text-slate-500">This event doesn&apos;t exist, hasn&apos;t been published yet, or was removed.</p>
      <ButtonLink href="/" className="mt-6">
        Browse events
      </ButtonLink>
    </div>
  );
}
