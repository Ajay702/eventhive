import "server-only";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { get, put } from "@vercel/blob";

// Files are stored on local disk (UPLOAD_DIR) by default, or in a private Vercel Blob store when the
// deployment has one connected (BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN). Either way they are served by
// /api/files/[name], so stored URLs never change. Private: participants' uploaded documents are not on a
// guessable public URL, only behind the random name.
const USE_BLOB = Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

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

  const name = `${randomUUID()}.${ext}`; // random name: no path traversal, no collisions
  if (USE_BLOB) {
    await put(`uploads/${name}`, file, { access: "private", contentType: file.type, addRandomSuffix: false });
  } else {
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  }
  return `/api/files/${name}`;
}

export async function readUpload(name: string) {
  if (!/^[0-9a-f-]{36}\.(png|jpg|webp|gif|pdf)$/.test(name)) return null;
  const ext = name.split(".").pop()!;
  try {
    if (USE_BLOB) {
      const res = await get(`uploads/${name}`, { access: "private" });
      if (!res || res.statusCode !== 200) return null;
      return { data: new Uint8Array(await new Response(res.stream).arrayBuffer()), contentType: CONTENT_TYPES[ext] };
    }
    const data = await readFile(path.join(UPLOAD_DIR, name));
    return { data, contentType: CONTENT_TYPES[ext] };
  } catch {
    return null;
  }
}
