import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { loadOwnedEvent } from "@/lib/page-data";
import { toPublicFields } from "@/lib/events";
import { FormBuilder } from "@/components/builder/form-builder";
import { Skeleton } from "@/components/ui";

export default function FormBuilderPage({ params }: PageProps<"/dashboard/events/[id]/form">) {
  return (
    <Suspense fallback={<Skeleton className="h-[60vh]" />}>
      {params.then(async ({ id }) => {
        await loadOwnedEvent(id);
        const fields = await prisma.formField.findMany({ where: { eventId: id }, orderBy: { position: "asc" } });
        return <FormBuilder eventId={id} initialFields={toPublicFields(fields)} />;
      })}
    </Suspense>
  );
}
