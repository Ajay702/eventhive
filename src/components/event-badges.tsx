import { Badge } from "./ui";

type EventLike = { status: string; registrationOpen: boolean; endAt: Date | string; takenDown?: boolean };

export function EventStatusBadge({ event }: { event: EventLike }) {
  if (event.takenDown) return <Badge color="red">Taken down</Badge>;
  if (event.status === "CANCELLED") return <Badge color="red">Cancelled</Badge>;
  if (event.status === "DRAFT") return <Badge>Draft</Badge>;
  if (new Date(event.endAt) < new Date()) return <Badge>Ended</Badge>;
  if (!event.registrationOpen) return <Badge color="yellow">Registrations closed</Badge>;
  return <Badge color="green">Published</Badge>;
}
