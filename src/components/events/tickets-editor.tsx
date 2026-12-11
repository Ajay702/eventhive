"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarClock, Plus, Save, Ticket } from "lucide-react";
import { api, ApiClientError } from "@/lib/client-api";
import { combineDateTime } from "@/lib/dates";
import { fieldErrors, ticketsSchema } from "@/lib/validation";
import { Alert, Button, Card, CardHeader, Field, Input } from "@/components/ui";

type Category = { key: string; id?: string; name: string; description: string; quantity: string; registered: number };

export function TicketsEditor({
  eventId,
  initial,
}: {
  eventId: string;
  initial: {
    categories: { id: string; name: string; description: string | null; quantity: number; registered: number }[];
    maxRegistrations: number | null;
    regStart: { date: string; time: string };
    regEnd: { date: string; time: string };
  };
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(
    initial.categories.map((c) => ({ key: c.id, id: c.id, name: c.name, description: c.description ?? "", quantity: String(c.quantity), registered: c.registered })),
  );
  const [maxRegs, setMaxRegs] = useState(initial.maxRegistrations?.toString() ?? "");
  const [regStart, setRegStart] = useState(initial.regStart);
  const [regEnd, setRegEnd] = useState(initial.regEnd);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const update = (key: string, patch: Partial<Category>) => setCategories((cs) => cs.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  const totalQuantity = categories.reduce((a, c) => a + (Number(c.quantity) || 0), 0);

  async function save() {
    setMessage(null);
    const body = {
      categories: categories.map((c) => ({ id: c.id, name: c.name, description: c.description, quantity: c.quantity })),
      maxRegistrations: maxRegs.trim() === "" ? null : maxRegs,
      registrationStartAt: regStart.date ? combineDateTime(regStart.date, regStart.time || "00:00").toISOString() : null,
      registrationEndAt: regEnd.date ? combineDateTime(regEnd.date, regEnd.time || "23:59").toISOString() : null,
    };
    const parsed = ticketsSchema.safeParse(body);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setMessage({ tone: "error", text: Object.values(errs)[0] });
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await api(`/api/events/${eventId}/tickets`, { method: "PUT", body });
      toast.success("Tickets and capacity saved");
      router.refresh();
    } catch (err) {
      const e = err as ApiClientError;
      setErrors(e.fields);
      setMessage({ tone: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {message && <Alert tone={message.tone}>{message.text}</Alert>}

      <Card>
        <CardHeader icon={<Ticket />} title="Ticket categories" description="All tickets are free. Each category has its own seat limit." />
        <div className="space-y-3 p-5">
          {categories.map((c, i) => (
            <div key={c.key} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-[1fr_1.5fr_120px_auto] sm:items-end">
              <Field label="Name" error={errors[`categories.${i}.name`]}>
                <Input value={c.name} onChange={(e) => update(c.key, { name: e.target.value })} placeholder="General" invalid={!!errors[`categories.${i}.name`]} />
              </Field>
              <Field label="Description">
                <Input value={c.description} onChange={(e) => update(c.key, { description: e.target.value })} placeholder="What's included" />
              </Field>
              <Field label="Seats" error={errors[`categories.${i}.quantity`]} hint={c.registered ? `${c.registered} taken` : undefined}>
                <Input type="number" min={Math.max(1, c.registered)} value={c.quantity} onChange={(e) => update(c.key, { quantity: e.target.value })} invalid={!!errors[`categories.${i}.quantity`]} />
              </Field>
              <Button
                type="button"
                variant="ghost"
                className="text-red-600"
                disabled={categories.length === 1 || c.registered > 0}
                title={c.registered > 0 ? "Has registrations — cannot be removed" : "Remove"}
                onClick={() => setCategories(categories.filter((x) => x.key !== c.key))}
              >
                Remove
              </Button>
            </div>
          ))}
          {errors.categories && <p className="text-sm text-red-600">{errors.categories}</p>}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setCategories([...categories, { key: crypto.randomUUID(), name: "", description: "", quantity: "50", registered: 0 }])}
          >
            <Plus aria-hidden /> Add ticket category
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader icon={<CalendarClock />} title="Capacity & registration window" description="Registrations stop automatically when seats run out or the window closes." />
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <Field
            label="Maximum registrations for the event"
            error={errors.maxRegistrations}
            hint={`Optional. Ticket seats add up to ${totalQuantity}; the lower number applies.`}
            className="sm:col-span-2"
          >
            <Input type="number" min={1} value={maxRegs} onChange={(e) => setMaxRegs(e.target.value)} placeholder={`No extra limit (${totalQuantity})`} className="max-w-xs" />
          </Field>
          <Field label="Registration opens (IST)" hint="Leave empty to open as soon as you publish">
            <div className="flex gap-2">
              <Input type="date" value={regStart.date} onChange={(e) => setRegStart({ ...regStart, date: e.target.value })} />
              <Input type="time" value={regStart.time} onChange={(e) => setRegStart({ ...regStart, time: e.target.value })} className="w-32" />
            </div>
          </Field>
          <Field label="Registration closes (IST)" error={errors.registrationEndAt} hint="Leave empty to accept until the event ends">
            <div className="flex gap-2">
              <Input type="date" value={regEnd.date} onChange={(e) => setRegEnd({ ...regEnd, date: e.target.value })} />
              <Input type="time" value={regEnd.time} onChange={(e) => setRegEnd({ ...regEnd, time: e.target.value })} className="w-32" />
            </div>
          </Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={save} loading={saving}>
          <Save aria-hidden /> Save tickets
        </Button>
      </div>
    </div>
  );
}
