"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { SectionType } from "@/lib/sections";
import { Button, Field, Input, Textarea } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";

// Config-driven content editor: each section type declares its inputs here,
// so adding a new section type only needs a schema (lib/sections.ts), a renderer and an entry below.

type Input = { key: string; label: string; kind?: "text" | "textarea" | "image"; placeholder?: string };

const OBJECT_FIELDS: Partial<Record<SectionType, Input[]>> = {
  ABOUT: [
    { key: "body", label: "Description", kind: "textarea", placeholder: "Tell people what the event is about. Leave a blank line between paragraphs." },
    { key: "image", label: "Image (optional)", kind: "image" },
  ],
  VENUE: [
    { key: "address", label: "Address", kind: "textarea" },
    { key: "directions", label: "Directions / how to reach", kind: "textarea" },
    { key: "mapUrl", label: "Map link (optional)", placeholder: "https://maps.google.com/..." },
  ],
  CONTACT: [
    { key: "email", label: "Email", placeholder: "Defaults to the event contact email" },
    { key: "phone", label: "Phone", placeholder: "Defaults to the event contact phone" },
    { key: "note", label: "Note", kind: "textarea" },
  ],
};

const LIST_FIELDS: Partial<Record<SectionType, { itemLabel: string; inputs: Input[] }>> = {
  SCHEDULE: {
    itemLabel: "agenda item",
    inputs: [
      { key: "time", label: "Time", placeholder: "10:00 AM" },
      { key: "title", label: "Title" },
      { key: "description", label: "Description", kind: "textarea" },
    ],
  },
  SPEAKERS: {
    itemLabel: "speaker",
    inputs: [
      { key: "name", label: "Name" },
      { key: "role", label: "Role / company" },
      { key: "bio", label: "Short bio", kind: "textarea" },
      { key: "photo", label: "Photo", kind: "image" },
    ],
  },
  SPONSORS: {
    itemLabel: "sponsor",
    inputs: [
      { key: "name", label: "Name" },
      { key: "tier", label: "Tier", placeholder: "Gold, Silver..." },
      { key: "url", label: "Website", placeholder: "https://" },
      { key: "logo", label: "Logo", kind: "image" },
    ],
  },
  FAQ: {
    itemLabel: "question",
    inputs: [
      { key: "question", label: "Question" },
      { key: "answer", label: "Answer", kind: "textarea" },
    ],
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Content = Record<string, any>;

function InputControl({ input, value, onChange }: { input: Input; value: string | undefined; onChange: (v: string) => void }) {
  if (input.kind === "image") {
    return <ImageUpload value={value || null} onChange={(url) => onChange(url ?? "")} aspect="square" />;
  }
  if (input.kind === "textarea") {
    return <Textarea rows={3} value={value ?? ""} placeholder={input.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
  return <Input value={value ?? ""} placeholder={input.placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function SectionContentEditor({ type, content, onChange }: { type: SectionType; content: Content; onChange: (c: Content) => void }) {
  const objectFields = OBJECT_FIELDS[type];
  if (objectFields) {
    return (
      <div className="space-y-3">
        {objectFields.map((input) => (
          <Field key={input.key} label={input.label}>
            <InputControl input={input} value={content[input.key]} onChange={(v) => onChange({ ...content, [input.key]: v })} />
          </Field>
        ))}
      </div>
    );
  }

  if (type === "GALLERY") {
    const images: string[] = content.images ?? [];
    return (
      <div className="space-y-2">
        <p className="text-xs text-slate-500">Leave empty to use the images uploaded in the event details.</p>
        <div className="flex flex-wrap gap-3">
          {images.map((src, i) => (
            <ImageUpload
              key={src + i}
              value={src}
              aspect="square"
              onChange={(url) => onChange({ images: url ? images.map((x, j) => (j === i ? url : x)) : images.filter((_, j) => j !== i) })}
            />
          ))}
          <ImageUpload value={null} aspect="square" label="Add" onChange={(url) => url && onChange({ images: [...images, url] })} />
        </div>
      </div>
    );
  }

  const list = LIST_FIELDS[type];
  if (!list) return null;
  const items: Content[] = content.items ?? [];
  const setItems = (next: Content[]) => onChange({ ...content, items: next });

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {list.itemLabel} {i + 1}
            </span>
            <div className="flex gap-1 text-sm">
              <button type="button" disabled={i === 0} className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-30" aria-label="Move up"
                onClick={() => setItems(items.map((x, j) => (j === i - 1 ? items[i] : j === i ? items[i - 1] : x)))}><ArrowUp className="size-3.5" aria-hidden /></button>
              <button type="button" disabled={i === items.length - 1} className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-30" aria-label="Move down"
                onClick={() => setItems(items.map((x, j) => (j === i + 1 ? items[i] : j === i ? items[i + 1] : x)))}><ArrowDown className="size-3.5" aria-hidden /></button>
              <button type="button" className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove" onClick={() => setItems(items.filter((_, j) => j !== i))}>
                <Trash2 className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
          {list.inputs.map((input) => (
            <Field key={input.key} label={input.label}>
              <InputControl
                input={input}
                value={item[input.key]}
                onChange={(v) => setItems(items.map((x, j) => (j === i ? { ...x, [input.key]: v } : x)))}
              />
            </Field>
          ))}
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" onClick={() => setItems([...items, {}])}>
        <Plus aria-hidden /> Add {list.itemLabel}
      </Button>
    </div>
  );
}
