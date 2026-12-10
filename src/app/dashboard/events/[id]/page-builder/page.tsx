import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { loadOwnedEvent } from "@/lib/page-data";
import { toLandingProps } from "@/lib/landing-data";
import { PageBuilder } from "@/components/builder/page-builder";
import { Skeleton } from "@/components/ui";

export default function PageBuilderPage({ params }: PageProps<"/dashboard/events/[id]/page-builder">) {
  return (
    <Suspense fallback={<BuilderSkeleton />}>
      {params.then(async ({ id }) => {
        const { event } = await loadOwnedEvent(id);
        const page = await prisma.landingPage.findUnique({ where: { eventId: id }, include: { sections: true } });
        const props = toLandingProps(event, page);
        return <PageBuilder eventId={id} event={props.event} initialSettings={props.settings} initialSections={props.sections} />;
      })}
    </Suspense>
  );
}

function BuilderSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <Skeleton className="h-[70vh]" />
      <Skeleton className="h-[70vh]" />
    </div>
  );
}
