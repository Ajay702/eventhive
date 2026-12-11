"use client";

import { ArrowLeft, ArrowRight, Check, MapPin, MonitorPlay } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError } from "@/lib/client-api";
import { EVENT_CATEGORIES, eventSchema, fieldErrors, type EventInput } from "@/lib/validation";
import { Alert, Button, Card, Field, Input, Select, Textarea, cn } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";

// Step-by-step event form, used for both "create" and "edit".
// Each step validates only its own fields before moving on; the server validates everything again.

const STEPS = [
  { title: "Basics", fields: ["name", "category", "description"] },
  { title: "Date & location", fields: ["date", "endDate", "startTime", "endTime", "mode", "venue", "onlineUrl"] },
  { title: "Organizer", fields: ["organizerName", "contactEmail", "contactPhone"] },
  { title: "Media", fields: ["bannerUrl", "logoUrl", "images", "videoUrl"] },
] as const;

export type EventFormValues = {
  name: string;
  description: string;
  category: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  mode: "OFFLINE" | "ONLINE";
  venue: string;
  onlineUrl: string;
  organizerName: string;
  contactEmail: string;
  contactPhone: string;
  bannerUrl: string | null;
  logoUrl: string | null;
  images: string[];
  videoUrl: string;
};

export function EventForm({ initial, eventId }: { initial: EventFormValues; eventId?: string }) {
  const router = useRouter();
  const isEdit = !!eventId;
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<EventFormValues>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const bind = (key: keyof EventFormValues) => ({
    id: key,
    value: values[key] as string,
    invalid: !!errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key, e.target.value as never),
  });

  /** Validates the whole form but only reports errors for the given steps. */
  function validate(stepIndexes: number[]) {
    const parsed = eventSchema.safeParse(values as EventInput);
    if (parsed.success) {
      setErrors({});
      return parsed.data;
    }
    const all = fieldErrors(parsed.error);
    const keys: readonly string[] = stepIndexes.flatMap((i) => STEPS[i].fields);
    const relevant = Object.fromEntries(Object.entries(all).filter(([k]) => keys.includes(k.split(".")[0])));
    setErrors(relevant);
    if (Object.keys(relevant).length === 0) return "step-ok" as const;
    // Jump to the first step that has an error
    const firstBad = STEPS.findIndex((s) => (s.fields as readonly string[]).some((f) => relevant[f]));
    if (firstBad >= 0) setStep(firstBad);
    return null;
  }

  function next() {
    if (validate([step])) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function submit() {
    setFormError(null);
    const data = validate(STEPS.map((_, i) => i));
    if (!data || data === "step-ok") return;
    setSaving(true);
    try {
      if (isEdit) {
        await api(`/api/events/${eventId}`, { method: "PATCH", body: values });
        router.push(`/dashboard/events/${eventId}`);
      } else {
        const res = await api<{ event: { id: string } }>("/api/events", { body: values });
        router.push(`/dashboard/events/${res.event.id}?created=1`);
      }
      router.refresh();
    } catch (err) {
      const e = err as ApiClientError;
      setErrors(e.fields);
      setFormError(e.message);
      setSaving(false);
    }
  }

  const isLast = step === STEPS.length - 1;

  return (
    <div className="mx-auto max-w-3xl">
      {/* Stepper */}
      <ol className="mb-8 flex items-center">
        {STEPS.map((s, i) => (
          <li key={s.title} className={cn("flex items-center", i < STEPS.length - 1 && "flex-1")}>
            <button
              type="button"
              onClick={() => (i < step || isEdit ? setStep(i) : undefined)}
              className={cn("flex items-center gap-2.5 text-left", i > step && !isEdit && "cursor-default")}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition",
                  i < step && "bg-brand-600 text-white",
                  i === step && "bg-white text-brand-700 ring-2 ring-brand-600 shadow-[0_0_0_4px_rgb(99_102_241/0.12)]",
                  i > step && "bg-white text-slate-400 ring-1 ring-slate-200",
                )}
              >
                {i < step ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              <span className={cn("text-sm font-medium", i === step ? "text-slate-950" : "text-slate-500", "max-sm:sr-only")}>
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </span>
            </button>
            {i < STEPS.length - 1 && <span className={cn("mx-3 h-px flex-1", i < step ? "bg-brand-600" : "bg-slate-200")} aria-hidden />}
          </li>
        ))}
      </ol>

      <Card className="p-5 sm:p-6">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (isLast) submit();
            else next();
          }}
          className="space-y-5"
        >
          {formError && <Alert>{formError}</Alert>}

          {step === 0 && (
            <>
              <Field label="Event name" htmlFor="name" required error={errors.name}>
                <Input {...bind("name")} placeholder="e.g. TechFest 2027" />
              </Field>
              <Field label="Category" htmlFor="category" required error={errors.category}>
                <Select {...bind("category")}>
                  <option value="">Select a category</option>
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Description" htmlFor="description" required error={errors.description} hint="Shown on the landing page; you can refine it in the page builder.">
                <Textarea {...bind("description")} rows={6} placeholder="What is the event about, who is it for?" />
              </Field>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start date" htmlFor="date" required error={errors.date}>
                  <Input type="date" {...bind("date")} />
                </Field>
                <Field label="End date" htmlFor="endDate" error={errors.endDate} hint="Leave empty for a one-day event">
                  <Input type="date" {...bind("endDate")} min={values.date} />
                </Field>
                <Field label="Start time (IST)" htmlFor="startTime" required error={errors.startTime}>
                  <Input type="time" {...bind("startTime")} />
                </Field>
                <Field label="End time (IST)" htmlFor="endTime" required error={errors.endTime}>
                  <Input type="time" {...bind("endTime")} />
                </Field>
              </div>
              <Field label="Event type" required>
                <div className="grid grid-cols-2 gap-3">
                  {(["OFFLINE", "ONLINE"] as const).map((m) => (
                    <label
                      key={m}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition",
                        values.mode === m ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-500" : "border-slate-200 hover:border-slate-300",
                      )}
                    >
                      <input type="radio" name="mode" className="sr-only" checked={values.mode === m} onChange={() => set("mode", m)} />
                      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg border", values.mode === m ? "border-brand-200 bg-white text-brand-600" : "border-slate-200 bg-slate-50 text-slate-500")}>
                        {m === "OFFLINE" ? <MapPin className="size-4" aria-hidden /> : <MonitorPlay className="size-4" aria-hidden />}
                      </span>
                      <span>
                        <span className="block font-medium">{m === "OFFLINE" ? "In person" : "Online"}</span>
                        <span className="text-xs text-slate-500">{m === "OFFLINE" ? "At a physical venue" : "Video call or stream"}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </Field>
              {values.mode === "OFFLINE" ? (
                <Field label="Venue / address" htmlFor="venue" required error={errors.venue}>
                  <Textarea {...bind("venue")} rows={2} placeholder="Auditorium, Building, City" />
                </Field>
              ) : (
                <Field label="Meeting link" htmlFor="onlineUrl" error={errors.onlineUrl} hint="Shared in the confirmation email. You can add it later.">
                  <Input {...bind("onlineUrl")} placeholder="https://meet.google.com/..." />
                </Field>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Organizer name" htmlFor="organizerName" required error={errors.organizerName} hint="Person, club or team running the event">
                <Input {...bind("organizerName")} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Contact email" htmlFor="contactEmail" required error={errors.contactEmail}>
                  <Input type="email" {...bind("contactEmail")} />
                </Field>
                <Field label="Contact phone" htmlFor="contactPhone" error={errors.contactPhone}>
                  <Input type="tel" {...bind("contactPhone")} />
                </Field>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <Field label="Event banner" hint="Wide image, about 1500 × 500 px">
                <ImageUpload value={values.bannerUrl} onChange={(url) => set("bannerUrl", url)} label="Upload banner" />
              </Field>
              <Field label="Event logo">
                <ImageUpload value={values.logoUrl} onChange={(url) => set("logoUrl", url)} label="Logo" aspect="square" />
              </Field>
              <Field label="More images" hint="Up to 12 images, shown in the gallery section">
                <div className="flex flex-wrap gap-3">
                  {values.images.map((img, i) => (
                    <ImageUpload
                      key={img}
                      value={img}
                      aspect="square"
                      onChange={(url) => set("images", url ? values.images.map((x, j) => (j === i ? url : x)) : values.images.filter((_, j) => j !== i))}
                    />
                  ))}
                  {values.images.length < 12 && (
                    <ImageUpload value={null} aspect="square" label="Add" onChange={(url) => url && set("images", [...values.images, url])} />
                  )}
                </div>
              </Field>
              <Field label="Promotional video link" htmlFor="videoUrl" error={errors.videoUrl} hint="YouTube or Vimeo link (optional)">
                <Input {...bind("videoUrl")} placeholder="https://www.youtube.com/watch?v=..." />
              </Field>
            </>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 pt-5">
            <Button type="button" variant="secondary" onClick={() => (step === 0 ? router.back() : setStep(step - 1))}>
              {step === 0 ? "Cancel" : (
                <>
                  <ArrowLeft aria-hidden /> Back
                </>
              )}
            </Button>
            <div className="flex gap-2">
              {isEdit && !isLast && (
                <Button type="button" variant="secondary" onClick={submit} loading={saving}>
                  Save changes
                </Button>
              )}
              <Button type="submit" loading={isLast && saving}>
                {isLast ? (isEdit ? "Save changes" : "Create event") : (
                  <>
                    Continue <ArrowRight aria-hidden />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
