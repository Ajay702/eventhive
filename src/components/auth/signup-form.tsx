"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError } from "@/lib/client-api";
import { fieldErrors, signupSchema } from "@/lib/validation";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";

export function SignupForm() {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "", description: "", logoUrl: null as string | null });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues({ ...values, [key]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setLoading(true);
    try {
      await api("/api/auth/signup", { body: parsed.data });
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      const e = err as ApiClientError;
      setErrors(e.fields);
      setFormError(e.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      {formError && <Alert>{formError}</Alert>}
      <div className="flex items-start gap-4">
        <ImageUpload value={values.logoUrl} onChange={(logoUrl) => setValues({ ...values, logoUrl })} label="Logo" aspect="square" />
        <Field label="Organization name" htmlFor="name" required error={errors.name} className="flex-1">
          <Input id="name" value={values.name} onChange={set("name")} invalid={!!errors.name} autoComplete="organization" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="email" required error={errors.email}>
          <Input id="email" type="email" value={values.email} onChange={set("email")} invalid={!!errors.email} autoComplete="email" />
        </Field>
        <Field label="Phone" htmlFor="phone" required error={errors.phone}>
          <Input id="phone" type="tel" value={values.phone} onChange={set("phone")} invalid={!!errors.phone} placeholder="+91 98765 43210" autoComplete="tel" />
        </Field>
      </div>
      <Field label="Password" htmlFor="password" required error={errors.password} hint="At least 8 characters with a letter and a number">
        <Input id="password" type="password" value={values.password} onChange={set("password")} invalid={!!errors.password} autoComplete="new-password" />
      </Field>
      <Field label="Description" htmlFor="description" error={errors.description} hint="What does your organization do? (optional)">
        <Textarea id="description" rows={3} value={values.description} onChange={set("description")} />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>
    </form>
  );
}
