import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { getPublicEvent, toPublicFields } from "@/lib/events";
import { toLandingProps } from "@/lib/landing-data";
import { LandingPage } from "@/components/landing/landing-page";
import { RegistrationForm } from "@/components/landing/registration-form";
import { Skeleton, Spinner } from "@/components/ui";

// Public landing page: /event/<slug>. No login needed.
export default function PublicEventPage({ params }: PageProps<"/event/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ slug }) => <EventLanding slug={slug} />)}
    </Suspense>
  );
}

async function EventLanding({ slug }: { slug: string }) {
  await connection(); // seat counts and open/closed state must be fresh on every request
  const loaded = await getPublicEvent(slug);
  if (!loaded) notFound();
  const { event, availability } = loaded;
  const props = toLandingProps(event, event.landingPage);

  return (
    <LandingPage
      {...props}
      banner={
        event.status === "CANCELLED" ? (
          <div className="bg-red-600 px-4 py-2 text-center text-sm font-medium text-white">This event has been cancelled by the organizer.</div>
        ) : null
      }
      registration={
        <RegistrationForm
          slug={event.slug}
          fields={toPublicFields(event.formFields)}
          tickets={event.ticketCategories.map((c) => ({ id: c.id, name: c.name, description: c.description, left: availability.perCategory[c.id] ?? 0 }))}
          availability={availability}
        />
      }
    />
  );
}

function PageSkeleton() {
  return (
    <div>
      <div className="flex h-[460px] items-center justify-center bg-slate-200">
        <Spinner className="h-8 w-8 text-slate-400" />
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-96" />
      </div>
      <p className="sr-only">
        Loading event… <Link href="/">Home</Link>
      </p>
    </div>
  );
}
