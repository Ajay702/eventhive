"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { toast } from "sonner";
import { Ban, DoorClosed, DoorOpen, EyeOff, Rocket, Trash2 } from "lucide-react";
import { Alert, Button } from "@/components/ui";

type Action = "publish" | "unpublish" | "close-registrations" | "open-registrations" | "cancel";

export function EventActions({ eventId, status, registrationOpen }: { eventId: string; status: string; registrationOpen: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(action: Action | "delete", confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(action);
    setError(null);
    try {
      if (action === "delete") {
        await api(`/api/events/${eventId}`, { method: "DELETE" });
        router.push("/dashboard/events");
      } else {
        await api(`/api/events/${eventId}/status`, { body: { action } });
        toast.success(
          { publish: "Event published", unpublish: "Event unpublished", "close-registrations": "Registrations closed", "open-registrations": "Registrations re-opened", cancel: "Event cancelled" }[action],
        );
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const cancelled = status === "CANCELLED";

  return (
    <div className="space-y-3">
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        {!cancelled && status === "DRAFT" && (
          <Button onClick={() => run("publish")} loading={busy === "publish"}>
            <Rocket aria-hidden /> Publish event
          </Button>
        )}
        {!cancelled && status === "PUBLISHED" && (
          <Button variant="secondary" onClick={() => run("unpublish", "Unpublish? The public page will stop being visible.")} loading={busy === "unpublish"}>
            <EyeOff aria-hidden /> Unpublish
          </Button>
        )}
        {!cancelled &&
          (registrationOpen ? (
            <Button variant="secondary" onClick={() => run("close-registrations")} loading={busy === "close-registrations"}>
              <DoorClosed aria-hidden /> Close registrations
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => run("open-registrations")} loading={busy === "open-registrations"}>
              <DoorOpen aria-hidden /> Re-open registrations
            </Button>
          ))}
        {!cancelled && (
          <Button
            variant="danger-outline"
            onClick={() => run("cancel", "Cancel this event? Registrations stop and the page shows it as cancelled. This cannot be undone.")}
            loading={busy === "cancel"}
          >
            <Ban aria-hidden /> Cancel event
          </Button>
        )}
        <Button
          variant="danger-outline"
          onClick={() => run("delete", "Delete this event and ALL its registrations permanently? This cannot be undone.")}
          loading={busy === "delete"}
        >
          <Trash2 aria-hidden /> Delete
        </Button>
      </div>
    </div>
  );
}
