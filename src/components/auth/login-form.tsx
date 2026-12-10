"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError } from "@/lib/client-api";
import { fieldErrors, loginSchema } from "@/lib/validation";
import { Alert, Button, Field, Input } from "@/components/ui";

/** Shared by the organization login and the admin login. */
export function LoginForm({ endpoint, redirectTo }: { endpoint: string; redirectTo: string }) {
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setLoading(true);
    try {
      await api(endpoint, { body: parsed.data });
      // Only follow internal dashboard links to avoid open redirects
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && next.startsWith(redirectTo) ? next : redirectTo);
      router.refresh();
    } catch (err) {
      setFormError((err as ApiClientError).message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      {formError && <Alert>{formError}</Alert>}
      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={values.email}
          invalid={!!errors.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
        />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          invalid={!!errors.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
        />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>
        Log in
      </Button>
    </form>
  );
}
