import { Eye } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { loadOwnedEvent } from "@/lib/page-data";
import { toLandingProps } from "@/lib/landing-data";
import { toPublicFields, withAvailability } from "@/lib/events";
import { LandingPage } from "@/components/landing/landing-page";
import { RegistrationForm } from "@/components/landing/registration-form";
import { Skeleton } from "@/components/ui";

// Full-page preview of the saved landing page, visible only to the owning organization
// (works for drafts too). The form is shown but cannot be submitted.
export default function PreviewPage({ params }: PageProps<"/dashboard/events/[id]/preview">) {
  return (
    <Suspense fallback={<Skeleton className="h-screen" />}>
      {params.then(async ({ id }) => {
        await loadOwnedEvent(id);
        const event = await prisma.event.findUniqueOrThrow({
          where: { id },
          include: {
            landingPage: { include: { sections: true } },
            formFields: { orderBy: { position: "asc" } },
            ticketCategories: { orderBy: { position: "asc" } },
          },
        });
        const { availability } = await withAvailability(event);
        const props = toLandingProps(event, event.landingPage);
        return (
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <LandingPage
              {...props}
              banner={
                <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-100 px-4 py-2 text-sm text-amber-900">
                  <Eye className="size-4" aria-hidden /> Preview of the saved page{event.status !== "PUBLISHED" && " — not published yet"}.
                  <Link href={`/dashboard/events/${id}/page-builder`} className="font-semibold underline">
                    Back to builder
                  </Link>
                </div>
              }
              registration={
                <RegistrationForm
                  slug={event.slug}
                  preview
                  fields={toPublicFields(event.formFields)}
                  tickets={event.ticketCategories.map((c) => ({ id: c.id, name: c.name, description: c.description, left: availability.perCategory[c.id] ?? 0 }))}
                  availability={{ ...availability, open: true, reason: null }}
                />
              }
            />
          </div>
        );
      })}
    </Suspense>
  );
}
