"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, ExternalLink, Monitor, Plus, Save, Smartphone, Trash2, X } from "lucide-react";
import { api, ApiClientError } from "@/lib/client-api";
import { FONTS, SECTION_META, SECTION_TYPES, TEMPLATES, emptyContent, type SectionType } from "@/lib/sections";
import { Alert, Button, ButtonLink, Card, Field, Input, Select, Textarea, cn } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";
import { LandingPage } from "@/components/landing/landing-page";
import { RegistrationMock } from "@/components/landing/registration-mock";
import type { LandingEvent, LandingSection, LandingSettings } from "@/components/landing/types";
import { MoveButtons, SortableList, moveItem } from "./sortable-list";
import { SectionContentEditor } from "./section-editor";

type Tab = "design" | "hero" | "sections";

const PRESETS = [
  { name: "Indigo", primaryColor: "#4f46e5", accentColor: "#f59e0b", backgroundColor: "#ffffff", textColor: "#0f172a" },
  { name: "Emerald", primaryColor: "#059669", accentColor: "#0ea5e9", backgroundColor: "#ffffff", textColor: "#052e16" },
  { name: "Sunset", primaryColor: "#e11d48", accentColor: "#f97316", backgroundColor: "#fff7ed", textColor: "#1c1917" },
  { name: "Midnight", primaryColor: "#a78bfa", accentColor: "#22d3ee", backgroundColor: "#0f172a", textColor: "#f1f5f9" },
];

/** Drops list items the organizer added but left completely empty. */
function cleanSection(s: LandingSection): LandingSection {
  if (!Array.isArray(s.content?.items)) return s;
  const items = s.content.items.filter((it: Record<string, string>) => Object.values(it).some((v) => String(v ?? "").trim()));
  return { ...s, content: { ...s.content, items } };
}

export function PageBuilder({
  eventId,
  event,
  initialSettings,
  initialSections,
}: {
  eventId: string;
  event: LandingEvent;
  initialSettings: LandingSettings;
  initialSections: LandingSection[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("sections");
  const [settings, setSettings] = useState(initialSettings);
  const [sections, setSections] = useState(initialSections);
  const [openId, setOpenId] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const update = (patch: Partial<LandingSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setDirty(true);
  };
  const updateSections = (next: LandingSection[]) => {
    setSections(next);
    setDirty(true);
  };
  const updateSection = (id: string, patch: Partial<LandingSection>) =>
    updateSections(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  function addSection(type: SectionType) {
    const section: LandingSection = { id: crypto.randomUUID(), type, title: SECTION_META[type].defaultTitle, visible: true, content: emptyContent(type) };
    updateSections([...sections, section]);
    setOpenId(section.id);
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const cleaned = sections.map(cleanSection);
      await api(`/api/events/${eventId}/page`, {
        method: "PUT",
        body: { ...settings, sections: cleaned.map(({ type, title, visible, content }) => ({ type, title, visible, content })) },
      });
      setSections(cleaned);
      setDirty(false);
      toast.success("Landing page saved", { description: "The public page now shows your changes." });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: (err as ApiClientError).message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      {/* ---------------- Editor panel ---------------- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex rounded-lg bg-slate-100 p-1 text-sm">
            {(["sections", "hero", "design"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn("rounded-md px-3 py-1.5 font-medium capitalize transition", tab === t ? "bg-white text-slate-950 shadow-xs" : "text-slate-600 hover:text-slate-900")}
              >
                {t === "hero" ? "Header" : t}
              </button>
            ))}
          </div>
          <Button onClick={save} loading={saving} disabled={!dirty && !saving}>
            <Save aria-hidden />
            {dirty ? "Save changes" : "Saved"}
          </Button>
        </div>
        {message && <Alert tone={message.tone}>{message.text}</Alert>}

        {tab === "design" && (
          <Card className="space-y-5 p-5">
            <Field label="Template">
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => update({ template: tpl.id })}
                    className={cn(
                      "rounded-lg border p-2 text-left text-xs",
                      settings.template === tpl.id ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-slate-200 hover:border-slate-300",
                    )}
                  >
                    <TemplateThumb id={tpl.id} />
                    <span className="mt-2 block font-semibold text-slate-800">{tpl.name}</span>
                    <span className="text-slate-500">{tpl.description}</span>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Colour presets">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => update({ primaryColor: p.primaryColor, accentColor: p.accentColor, backgroundColor: p.backgroundColor, textColor: p.textColor })}
                    className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs hover:bg-slate-50"
                  >
                    <span className="flex">
                      {[p.primaryColor, p.accentColor, p.backgroundColor].map((c) => (
                        <span key={c} className="-ml-1 h-4 w-4 rounded-full ring-2 ring-white first:ml-0" style={{ background: c }} />
                      ))}
                    </span>
                    {p.name}
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["primaryColor", "Primary"],
                  ["accentColor", "Accent"],
                  ["backgroundColor", "Background"],
                  ["textColor", "Text"],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settings[key]}
                      onChange={(e) => update({ [key]: e.target.value })}
                      className="h-10 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1"
                      aria-label={`${label} colour`}
                    />
                    <Input
                      value={settings[key]}
                      onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && update({ [key]: e.target.value })}
                      className="font-mono"
                    />
                  </div>
                </Field>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Font">
                <Select value={settings.fontFamily} onChange={(e) => update({ fontFamily: e.target.value as LandingSettings["fontFamily"] })}>
                  {FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Button style">
                <Select value={settings.buttonStyle} onChange={(e) => update({ buttonStyle: e.target.value as LandingSettings["buttonStyle"] })}>
                  <option value="rounded">Rounded</option>
                  <option value="pill">Pill</option>
                  <option value="square">Square</option>
                </Select>
              </Field>
            </div>
          </Card>
        )}

        {tab === "hero" && (
          <Card className="space-y-4 p-5">
            <Field label="Page heading" required>
              <Input value={settings.heroHeading} onChange={(e) => update({ heroHeading: e.target.value })} />
            </Field>
            <Field label="Sub-heading">
              <Textarea rows={2} value={settings.heroSubheading ?? ""} onChange={(e) => update({ heroSubheading: e.target.value })} placeholder="One line that makes people want to come" />
            </Field>
            <Field label="Header image" hint="Leave empty to use the event banner">
              <ImageUpload value={settings.heroImageUrl} onChange={(url) => update({ heroImageUrl: url })} label="Upload header image" />
            </Field>
            <Field label="Highlights" hint="Short selling points shown as badges, e.g. “Free lunch”">
              <div className="space-y-2">
                {settings.highlights.map((h, i) => (
                  <div key={i} className="flex gap-2">
                    <Input value={h} onChange={(e) => update({ highlights: settings.highlights.map((x, j) => (j === i ? e.target.value : x)) })} />
                    <Button type="button" variant="ghost" size="sm" aria-label="Remove highlight" onClick={() => update({ highlights: settings.highlights.filter((_, j) => j !== i) })}>
                      <X aria-hidden />
                    </Button>
                  </div>
                ))}
                {settings.highlights.length < 12 && (
                  <Button type="button" variant="secondary" size="sm" onClick={() => update({ highlights: [...settings.highlights, ""] })}>
                    <Plus aria-hidden /> Add highlight
                  </Button>
                )}
              </div>
            </Field>
          </Card>
        )}

        {tab === "sections" && (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">Drag the handle or use the arrows to reorder. Click a section to edit its content.</p>
            <SortableList
              items={sections}
              onChange={updateSections}
              renderItem={(s, index, handle) => (
                <Card className={cn("overflow-hidden", !s.visible && "opacity-60")}>
                  <div className="flex items-center gap-1 px-2 py-2">
                    {handle}
                    <button type="button" className="min-w-0 flex-1 truncate px-1 text-left text-sm font-medium" onClick={() => setOpenId(openId === s.id ? null : s.id)}>
                      {s.title}
                      <span className="ml-2 text-xs font-normal text-slate-400">{SECTION_META[s.type].label}</span>
                    </button>
                    <MoveButtons index={index} count={sections.length} onMove={(dir) => updateSections(moveItem(sections, index, dir))} />
                    <button
                      type="button"
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      onClick={() => updateSection(s.id, { visible: !s.visible })}
                      aria-label={s.visible ? "Hide section" : "Show section"}
                      title={s.visible ? "Hide" : "Show"}
                    >
                      {s.visible ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />}
                    </button>
                    <button
                      type="button"
                      className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete section"
                      onClick={() => window.confirm(`Remove the "${s.title}" section?`) && updateSections(sections.filter((x) => x.id !== s.id))}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                  {openId === s.id && (
                    <div className="space-y-3 border-t border-slate-100 p-4">
                      <Field label="Section title">
                        <Input value={s.title} onChange={(e) => updateSection(s.id, { title: e.target.value })} />
                      </Field>
                      <SectionContentEditor type={s.type} content={s.content ?? {}} onChange={(content) => updateSection(s.id, { content })} />
                    </div>
                  )}
                </Card>
              )}
            />
            {sections.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">No sections yet — add one below.</p>}
            <Card className="p-4">
              <p className="mb-2 text-sm font-medium text-slate-700">Add a section</p>
              <div className="flex flex-wrap gap-2">
                {SECTION_TYPES.map((type) => (
                  <Button key={type} type="button" variant="secondary" size="sm" onClick={() => addSection(type)} title={SECTION_META[type].description}>
                    <Plus aria-hidden /> {SECTION_META[type].label}
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* ---------------- Live preview ---------------- */}
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-700">
            Live preview {dirty && <span className="text-amber-600">· unsaved changes</span>}
          </p>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-1 text-xs">
              {(["desktop", "mobile"] as const).map((d) => (
                <button key={d} type="button" onClick={() => setDevice(d)} className={cn("inline-flex items-center gap-1.5 rounded-md px-3 py-1 capitalize", device === d ? "bg-white shadow-xs" : "text-slate-600")}>
                  {d === "desktop" ? <Monitor className="size-3.5" aria-hidden /> : <Smartphone className="size-3.5" aria-hidden />}
                  {d === "desktop" ? "Desktop" : "Mobile"}
                </button>
              ))}
            </div>
            <ButtonLink href={`/dashboard/events/${eventId}/preview`} target="_blank" variant="secondary" size="sm">
              Full preview <ExternalLink aria-hidden />
            </ButtonLink>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-slate-200 shadow-inner">
          <div className="flex items-center gap-1.5 border-b border-slate-300 bg-slate-100 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="h-[75vh] overflow-y-auto">
            <div className={cn("mx-auto bg-white transition-all", device === "mobile" ? "max-w-[390px]" : "w-full")}>
              {/* The landing page uses container queries, so it adapts to this frame width like a real phone */}
              <LandingPage event={event} settings={settings} sections={sections} registration={<RegistrationMock />} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplateThumb({ id }: { id: string }) {
  if (id === "modern") {
    return (
      <div className="grid h-12 grid-cols-2 gap-1 rounded bg-brand-50 p-1.5">
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded bg-slate-400" />
          <div className="h-1.5 w-2/3 rounded bg-slate-300" />
          <div className="h-2 w-1/2 rounded bg-brand-500" />
        </div>
        <div className="rounded bg-gradient-to-br from-brand-400 to-amber-300" />
      </div>
    );
  }
  if (id === "minimal") {
    return (
      <div className="h-12 space-y-1 rounded border border-slate-200 bg-white p-1.5">
        <div className="h-2 w-3/4 rounded bg-slate-500" />
        <div className="h-1.5 w-1/2 rounded bg-slate-300" />
        <div className="h-1 w-6 rounded bg-amber-400" />
      </div>
    );
  }
  return (
    <div className="flex h-12 flex-col items-center justify-center gap-1 rounded bg-gradient-to-br from-slate-600 to-slate-800 p-1.5">
      <div className="h-1.5 w-2/3 rounded bg-white/90" />
      <div className="h-2 w-1/3 rounded bg-white/70" />
    </div>
  );
}
