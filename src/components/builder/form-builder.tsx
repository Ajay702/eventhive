"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Save, Trash2, X } from "lucide-react";
import { api, ApiClientError } from "@/lib/client-api";
import { CHOICE_TYPES, FIELD_TYPES, FIELD_TYPE_LABELS, fieldErrors, formFieldsSchema, type FieldType } from "@/lib/validation";
import type { PublicField } from "@/lib/registration";
import { Alert, Badge, Button, Card, Field, Input, Select, cn } from "@/components/ui";
import { RegistrationForm } from "@/components/landing/registration-form";
import { MoveButtons, SortableList, moveItem } from "./sortable-list";

type BuilderField = Omit<PublicField, "id"> & { id: string; isNew?: boolean };

// One-click presets for the fields the brief mentions
const PRESETS: { label: string; type: FieldType; options?: string[] }[] = [
  { label: "College / University", type: "SHORT_TEXT" },
  { label: "Course / Branch", type: "SHORT_TEXT" },
  { label: "Year of study", type: "DROPDOWN", options: ["1st year", "2nd year", "3rd year", "4th year", "Graduated"] },
  { label: "Company", type: "SHORT_TEXT" },
  { label: "Designation", type: "SHORT_TEXT" },
  { label: "Age", type: "NUMBER" },
  { label: "Gender", type: "RADIO", options: ["Female", "Male", "Non-binary", "Prefer not to say"] },
  { label: "Address", type: "LONG_TEXT" },
];

function newField(label: string, type: FieldType, options: string[] = []): BuilderField {
  return {
    id: crypto.randomUUID(),
    isNew: true,
    systemKey: null,
    label,
    type,
    required: false,
    placeholder: null,
    helpText: null,
    options: CHOICE_TYPES.includes(type) && options.length === 0 ? ["Option 1", "Option 2"] : options,
    minLength: null,
    maxLength: null,
    minValue: null,
    maxValue: null,
  };
}

export function FormBuilder({ eventId, initialFields }: { eventId: string; initialFields: PublicField[] }) {
  const router = useRouter();
  const [fields, setFields] = useState<BuilderField[]>(initialFields);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const change = (next: BuilderField[]) => {
    setFields(next);
    setDirty(true);
  };
  const updateField = (id: string, patch: Partial<BuilderField>) => change(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  function add(label: string, type: FieldType, options?: string[]) {
    const f = newField(label, type, options);
    change([...fields, f]);
    setOpenId(f.id);
  }

  async function save() {
    setMessage(null);
    // New fields get their real IDs from the server, so don't send the temporary ones
    const payload = fields.map(({ isNew, id, ...f }) => ({ ...f, id: isNew ? undefined : id }));
    const parsed = formFieldsSchema.safeParse(payload);
    if (!parsed.success) {
      setMessage({ tone: "error", text: Object.values(fieldErrors(parsed.error))[0] });
      return;
    }
    setSaving(true);
    try {
      const res = await api<{ fields: PublicField[] }>(`/api/events/${eventId}/form`, { method: "PUT", body: payload });
      setFields(res.fields); // replace temporary IDs with the saved ones
      setDirty(false);
      toast.success("Registration form saved");
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: (err as ApiClientError).message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-500">Drag or use arrows to reorder. Name and email are required for the confirmation email.</p>
          <Button onClick={save} loading={saving} disabled={!dirty && !saving}>
            <Save aria-hidden />
            {dirty ? "Save form" : "Saved"}
          </Button>
        </div>
        {message && <Alert tone={message.tone}>{message.text}</Alert>}

        <SortableList
          items={fields}
          onChange={change}
          renderItem={(f, index, handle) => {
            const locked = f.systemKey === "name" || f.systemKey === "email";
            const isChoice = CHOICE_TYPES.includes(f.type);
            const isText = f.type === "SHORT_TEXT" || f.type === "LONG_TEXT";
            return (
              <Card>
                <div className="flex items-center gap-1 px-2 py-2">
                  {handle}
                  <button type="button" className="min-w-0 flex-1 truncate px-1 text-left text-sm" onClick={() => setOpenId(openId === f.id ? null : f.id)}>
                    <span className="font-medium">{f.label || "Untitled field"}</span>
                    {f.required && <span className="text-red-500"> *</span>}
                    <span className="ml-2 text-xs text-slate-400">{FIELD_TYPE_LABELS[f.type]}</span>
                  </button>
                  {locked && <Badge color="blue">Built-in</Badge>}
                  <label className="ml-1 flex items-center gap-1 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={f.required}
                      disabled={locked}
                      onChange={(e) => updateField(f.id, { required: e.target.checked })}
                      className="accent-brand-600"
                    />
                    Required
                  </label>
                  <MoveButtons index={index} count={fields.length} onMove={(dir) => change(moveItem(fields, index, dir))} />
                  <button
                    type="button"
                    disabled={locked}
                    className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-20 disabled:hover:bg-transparent"
                    aria-label="Remove field"
                    onClick={() => change(fields.filter((x) => x.id !== f.id))}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>

                {openId === f.id && (
                  <div className="grid gap-3 border-t border-slate-100 p-4 sm:grid-cols-2">
                    <Field label="Label">
                      <Input value={f.label} onChange={(e) => updateField(f.id, { label: e.target.value })} />
                    </Field>
                    <Field label="Type">
                      <Select
                        value={f.type}
                        disabled={locked}
                        onChange={(e) => {
                          const type = e.target.value as FieldType;
                          updateField(f.id, { type, options: CHOICE_TYPES.includes(type) && f.options.length === 0 ? ["Option 1", "Option 2"] : f.options });
                        }}
                      >
                        {FIELD_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {FIELD_TYPE_LABELS[t]}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    {!isChoice && f.type !== "FILE" && (
                      <Field label="Placeholder">
                        <Input value={f.placeholder ?? ""} onChange={(e) => updateField(f.id, { placeholder: e.target.value })} />
                      </Field>
                    )}
                    <Field label="Help text" className={cn(isChoice || f.type === "FILE" ? "sm:col-span-2" : "")}>
                      <Input value={f.helpText ?? ""} onChange={(e) => updateField(f.id, { helpText: e.target.value })} />
                    </Field>

                    {isChoice && (
                      <Field label="Options" className="sm:col-span-2">
                        <div className="space-y-2">
                          {f.options.map((o, i) => (
                            <div key={i} className="flex gap-2">
                              <Input value={o} onChange={(e) => updateField(f.id, { options: f.options.map((x, j) => (j === i ? e.target.value : x)) })} />
                              <Button type="button" variant="ghost" size="sm" aria-label="Remove option" onClick={() => updateField(f.id, { options: f.options.filter((_, j) => j !== i) })}>
                                <X aria-hidden />
                              </Button>
                            </div>
                          ))}
                          <Button type="button" variant="secondary" size="sm" onClick={() => updateField(f.id, { options: [...f.options, `Option ${f.options.length + 1}`] })}>
                            <Plus aria-hidden /> Add option
                          </Button>
                        </div>
                      </Field>
                    )}

                    {isText && (
                      <>
                        <Field label="Min length">
                          <Input type="number" min={0} value={f.minLength ?? ""} onChange={(e) => updateField(f.id, { minLength: e.target.value === "" ? null : Number(e.target.value) })} />
                        </Field>
                        <Field label="Max length">
                          <Input type="number" min={1} value={f.maxLength ?? ""} onChange={(e) => updateField(f.id, { maxLength: e.target.value === "" ? null : Number(e.target.value) })} />
                        </Field>
                      </>
                    )}
                    {f.type === "NUMBER" && (
                      <>
                        <Field label="Minimum value">
                          <Input type="number" value={f.minValue ?? ""} onChange={(e) => updateField(f.id, { minValue: e.target.value === "" ? null : Number(e.target.value) })} />
                        </Field>
                        <Field label="Maximum value">
                          <Input type="number" value={f.maxValue ?? ""} onChange={(e) => updateField(f.id, { maxValue: e.target.value === "" ? null : Number(e.target.value) })} />
                        </Field>
                      </>
                    )}
                  </div>
                )}
              </Card>
            );
          }}
        />

        <Card className="space-y-3 p-4">
          <p className="text-sm font-medium text-slate-700">Add a field</p>
          <div className="flex flex-wrap gap-2">
            {FIELD_TYPES.map((t) => (
              <Button key={t} type="button" variant="secondary" size="sm" onClick={() => add(FIELD_TYPE_LABELS[t], t)}>
                <Plus aria-hidden /> {FIELD_TYPE_LABELS[t]}
              </Button>
            ))}
          </div>
          <p className="pt-2 text-sm font-medium text-slate-700">Common fields</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.filter((p) => !fields.some((f) => f.label === p.label)).map((p) => (
              <Button key={p.label} type="button" variant="ghost" size="sm" className="border border-dashed border-slate-300" onClick={() => add(p.label, p.type, p.options)}>
                <Plus aria-hidden /> {p.label}
              </Button>
            ))}
            {!fields.some((f) => f.systemKey === "phone") && (
              <Button type="button" variant="ghost" size="sm" className="border border-dashed border-slate-300" onClick={() => change([...fields, { ...newField("Phone", "PHONE"), systemKey: "phone" }])}>
                <Plus aria-hidden /> Phone
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Live preview of the public form, using the real form component */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 text-sm font-medium text-slate-700">Live preview</p>
        <div className="max-h-[80vh] overflow-y-auto rounded-2xl bg-slate-100 p-3">
          <RegistrationForm
            key={fields.map((f) => f.id + f.type).join()}
            slug=""
            preview
            fields={fields}
            tickets={[{ id: "preview", name: "General", description: null, left: 100 }]}
            availability={{ open: true, reason: null, seatsLeft: 100 }}
          />
        </div>
      </div>
    </div>
  );
}
