import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin, getCurrentOrg } from "./auth";
import { fieldErrors } from "./validation";

// Small helpers so every API route answers in the same shape:
//   success: { ...data }    error: { error: string, fieldErrors?: { path: message } }

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = (what = "Not found") => new ApiError(404, what);

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** Wraps a route handler: turns thrown ApiError / ZodError into JSON responses. */
export function handle<Ctx>(fn: (req: Request, ctx: Ctx) => Promise<Response>) {
  return async (req: Request, ctx: Ctx) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message, fieldErrors: err.fields }, { status: err.status });
      }
      if (err instanceof z.ZodError) {
        const fields = fieldErrors(err);
        return NextResponse.json(
          { error: Object.values(fields)[0] ?? "Invalid input", fieldErrors: fields },
          { status: 422 },
        );
      }
      console.error(err);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function readJson(req: Request) {
  // Requiring a JSON content type means a plain cross-site HTML form can't call
  // these endpoints (basic CSRF protection, together with SameSite cookies).
  if (!req.headers.get("content-type")?.includes("application/json")) {
    throw new ApiError(415, "Content-Type must be application/json");
  }
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON");
  }
}

export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.output<S>> {
  return schema.parse(await readJson(req));
}

export async function requireOrg() {
  const org = await getCurrentOrg();
  if (!org) throw new ApiError(401, "Please log in to continue");
  return org;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new ApiError(401, "Admin login required");
  return admin;
}
