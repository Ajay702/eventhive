"use client";

import { Check, Lock } from "lucide-react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError, uploadFile } from "@/lib/client-api";
import { validateAnswer, validateAnswers, type AnswerValue, type Answers, type PublicField } from "@/lib/registration";
import { Spinner } from "@/components/ui";

type Ticket = { id: string; name: string; description: string | null; left: number };

/**
 * The public registration form, rendered from the organizer's form builder fields.
 * Validates in the browser with the same rules the API uses (lib/registration.ts).
 */
export function RegistrationForm({
  slug,
  fields,
  tickets,
  availability,
  preview = false,
}: {
  slug: string;
  fields: PublicField[];
  tickets: Ticket[];
  availability: { open: boolean; reason: string | null; seatsLeft: number };
  preview?: boolean;
}) {
  const router = useRouter();
  const firstAvailable = tickets.find((t) => t.left > 0)?.id ?? "";
  const [ticketId, setTicketId] = useState(firstAvailable);
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function setAnswer(field: PublicField, value: AnswerValue) {
    setAnswers((a) => ({ ...a, [field.id]: value }));
    // Re-validate a field as the user fixes it
    if (touched[field.id] || errors[field.id]) {
      const error = validateAnswer(field, value);
      setErrors((e) => {
        const next = { ...e };
        if (error) next[field.id] = error;
        else delete next[field.id];
        return next;
      });
    }
  }

  function onBlur(field: PublicField) {
    setTouched((t) => ({ ...t, [field.id]: true }));
    const error = validateAnswer(field, answers[field.id]);
    setErrors((e) => {
      const next = { ...e };
      if (error) next[field.id] = error;
      else delete next[field.id];
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const found = validateAnswers(fields, answers);
    if (!ticketId) found.ticketCategoryId = "Pick a ticket category";
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError("Please fix the highlighted fields.");
      document.getElementById(`f-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    if (preview) {
      setFormError("This is a preview — submissions are disabled.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api<{ code: string }>(`/api/public/events/${slug}/register`, { body: { ticketCategoryId: ticketId, answers } });
      router.push(`/event/${slug}/ticket/${res.code}?new=1`);
    } catch (err) {
      const e = err as ApiClientError;
      setErrors(e.fields);
      setFormError(e.message);
      setSubmitting(false);
    }
  }

  if (!availability.open) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-slate-900 shadow-lg ring-1 ring-black/5">
        <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><Lock className="size-5" aria-hidden /></div>
        <h3 className="mt-2 text-lg font-bold">Registration unavailable</h3>
        <p className="mt-1 text-sm text-slate-600">{availability.reason}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl bg-white p-6 text-slate-900 shadow-lg ring-1 ring-black/5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">Register</h3>
          <p className="text-sm text-slate-500">Free · takes under a minute</p>
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: "var(--lp-accent, #f59e0b)" }}>
          {availability.seatsLeft} seats left
        </span>
      </div>

      {formError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {formError}
        </p>
      )}

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-medium">
          Ticket <span className="text-red-500">*</span>
        </legend>
        <div className="space-y-2">
          {tickets.map((t) => {
            const soldOut = t.left <= 0;
            return (
              <label
                key={t.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                  soldOut ? "cursor-not-allowed opacity-50" : ticketId === t.id ? "border-[var(--lp-primary,#2563eb)] bg-slate-50 ring-1 ring-[var(--lp-primary,#2563eb)]" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="ticket"
                  className="mt-0.5"
                  style={{ accentColor: "var(--lp-primary, #2563eb)" }}
                  disabled={soldOut}
                  checked={ticketId === t.id}
                  onChange={() => setTicketId(t.id)}
                />
                <span className="flex-1">
                  <span className="flex justify-between gap-2 font-semibold">
                    {t.name}
                    <span className="font-normal text-slate-500">{soldOut ? "Sold out" : `${t.left} left`}</span>
                  </span>
                  {t.description && <span className="block text-slate-500">{t.description}</span>}
                  <span className="text-xs font-medium text-emerald-600">Free</span>
                </span>
              </label>
            );
          })}
        </div>
        {errors.ticketCategoryId && <p className="mt-1 text-xs text-red-600">{errors.ticketCategoryId}</p>}
      </fieldset>

      <div className="mt-5 space-y-4">
        {fields.map((field) => (
          <FieldInput
            key={field.id}
            field={field}
            value={answers[field.id]}
            error={errors[field.id]}
            onChange={(v) => setAnswer(field, v)}
            onBlur={() => onBlur(field)}
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
        style={{ background: "var(--lp-primary, #2563eb)", borderRadius: "var(--lp-radius, 10px)" }}
      >
        {submitting && <Spinner className="h-4 w-4" />}
        {submitting ? "Registering…" : "Complete registration"}
      </button>
      <p className="mt-3 text-center text-xs text-slate-400">You&apos;ll receive a confirmation email with your ticket.</p>
    </form>
  );
}

const inputClass = (error?: string) =>
  `w-full rounded-lg border bg-white px-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-400/40 ${error ? "border-red-400" : "border-slate-300"}`;

function FieldInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: {
  field: PublicField;
  value: AnswerValue | undefined;
  error?: string;
  onChange: (v: AnswerValue) => void;
  onBlur: () => void;
}) {
  const id = `f-${field.id}`;
  const str = typeof value === "string" ? value : "";
  const common = {
    id,
    name: field.id,
    required: field.required,
    onBlur,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  const [uploading, setUploading] = useState(false);

  let control: React.ReactNode;
  switch (field.type) {
    case "LONG_TEXT":
      control = (
        <textarea {...common} rows={4} className={`${inputClass(error)} py-2`} placeholder={field.placeholder ?? ""} maxLength={field.maxLength ?? 5000} value={str} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case "DROPDOWN":
      control = (
        <select {...common} className={`${inputClass(error)} h-10`} value={str} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select…</option>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
      break;
    case "RADIO":
      control = (
        <div className="flex flex-wrap gap-x-5 gap-y-2" role="radiogroup" id={id} tabIndex={-1}>
          {field.options.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input type="radio" name={field.id} checked={str === o} onChange={() => onChange(o)} onBlur={onBlur} style={{ accentColor: "var(--lp-primary, #2563eb)" }} />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    case "CHECKBOX": {
      const selected = Array.isArray(value) ? value : [];
      control = (
        <div className="flex flex-wrap gap-x-5 gap-y-2" id={id} tabIndex={-1}>
          {field.options.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(o)}
                onChange={(e) => onChange(e.target.checked ? [...selected, o] : selected.filter((x) => x !== o))}
                onBlur={onBlur}
                style={{ accentColor: "var(--lp-primary, #2563eb)" }}
              />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    }
    case "FILE":
      control = (
        <div className="flex items-center gap-3">
          <input
            id={id}
            type="file"
            accept="image/*,application/pdf"
            className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return onChange("");
              setUploading(true);
              try {
                onChange(await uploadFile(file, "document"));
              } catch (err) {
                onChange("invalid-upload");
                alert((err as Error).message);
              } finally {
                setUploading(false);
              }
            }}
          />
          {uploading && <Spinner className="h-4 w-4" />}
          {str.startsWith("/api/files/") && <span className="inline-flex items-center gap-1 text-xs text-emerald-600"><Check className="size-3" aria-hidden /> Uploaded</span>}
        </div>
      );
      break;
    default: {
      const type = { EMAIL: "email", PHONE: "tel", NUMBER: "number", DATE: "date", SHORT_TEXT: "text" }[field.type as string] ?? "text";
      control = (
        <input
          {...common}
          type={type}
          inputMode={field.type === "PHONE" ? "tel" : field.type === "NUMBER" ? "decimal" : undefined}
          autoComplete={field.systemKey === "name" ? "name" : field.systemKey === "email" ? "email" : field.systemKey === "phone" ? "tel" : undefined}
          className={`${inputClass(error)} h-10`}
          placeholder={field.placeholder ?? ""}
          min={field.minValue ?? undefined}
          max={field.maxValue ?? undefined}
          maxLength={field.type === "SHORT_TEXT" ? (field.maxLength ?? 200) : undefined}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {field.label}
        {field.required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {control}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : (
        field.helpText && <p className="text-xs text-slate-500">{field.helpText}</p>
      )}
    </div>
  );
}
