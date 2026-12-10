import "server-only";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// Local disk storage. Files are written to UPLOAD_DIR and served by /api/files/[name].
// To move to S3/Cloudinary later only this file has to change.

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads");

export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};
// Participants may also upload documents through FILE form fields.
export const DOCUMENT_TYPES: Record<string, string> = { ...IMAGE_TYPES, "application/pdf": "pdf" };

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  pdf: "application/pdf",
};

export async function saveUpload(file: File, allowed: Record<string, string>) {
  const ext = allowed[file.type];
  if (!ext) throw new Error(`File type not allowed. Allowed: ${Object.values(allowed).join(", ")}`);
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File is larger than 5 MB");

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`; // random name: no path traversal, no collisions
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/api/files/${name}`;
}

export async function readUpload(name: string) {
  if (!/^[0-9a-f-]{36}\.(png|jpg|webp|gif|pdf)$/.test(name)) return null;
  try {
    const data = await readFile(path.join(UPLOAD_DIR, name));
    const ext = name.split(".").pop()!;
    return { data, contentType: CONTENT_TYPES[ext] };
  } catch {
    return null;
  }
}
