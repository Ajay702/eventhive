"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { Button } from "@/components/ui";

export function OrgToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      variant={isActive ? "danger-outline" : "secondary"}
      loading={busy}
      onClick={async () => {
        if (isActive && !window.confirm("Deactivate this organization? It will be logged out and its event pages hidden.")) return;
        setBusy(true);
        try {
          await api(`/api/admin/organizations/${id}`, { method: "PATCH", body: { isActive: !isActive } });
          router.refresh();
        } catch (err) {
          alert((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}

export function EventTakedown({ id, takenDown }: { id: string; takenDown: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      variant={takenDown ? "secondary" : "danger-outline"}
      loading={busy}
      onClick={async () => {
        let reason: string | null = null;
        if (!takenDown) {
          reason = window.prompt("Reason for taking down this event (shown to the organizer):", "Violates platform guidelines");
          if (reason === null) return;
        }
        setBusy(true);
        try {
          await api(`/api/admin/events/${id}`, { method: "PATCH", body: { takenDown: !takenDown, reason: reason ?? undefined } });
          router.refresh();
        } catch (err) {
          alert((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {takenDown ? "Restore" : "Take down"}
    </Button>
  );
}
