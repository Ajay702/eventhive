"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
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
            🚀 Publish event
          </Button>
        )}
        {!cancelled && status === "PUBLISHED" && (
          <Button variant="secondary" onClick={() => run("unpublish", "Unpublish? The public page will stop being visible.")} loading={busy === "unpublish"}>
            Unpublish
          </Button>
        )}
        {!cancelled &&
          (registrationOpen ? (
            <Button variant="secondary" onClick={() => run("close-registrations")} loading={busy === "close-registrations"}>
              Close registrations
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => run("open-registrations")} loading={busy === "open-registrations"}>
              Re-open registrations
            </Button>
          ))}
        {!cancelled && (
          <Button
            variant="danger-outline"
            onClick={() => run("cancel", "Cancel this event? Registrations stop and the page shows it as cancelled. This cannot be undone.")}
            loading={busy === "cancel"}
          >
            Cancel event
          </Button>
        )}
        <Button
          variant="danger-outline"
          onClick={() => run("delete", "Delete this event and ALL its registrations permanently? This cannot be undone.")}
          loading={busy === "delete"}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
