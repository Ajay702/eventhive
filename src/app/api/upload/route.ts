import { ApiError, handle, ok } from "@/lib/api";
import { DOCUMENT_TYPES, IMAGE_TYPES, saveUpload } from "@/lib/storage";

// POST multipart/form-data { file, kind: "image" | "document" }
// Open to visitors because the sign-up logo and participant "file upload" fields
// are submitted before anyone is logged in. Type and size are restricted in saveUpload.
export const POST = handle(async (req) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "No file received");
  const kind = form?.get("kind") === "document" ? "document" : "image";

  try {
    const url = await saveUpload(file, kind === "document" ? DOCUMENT_TYPES : IMAGE_TYPES);
    return ok({ url }, 201);
  } catch (err) {
    throw new ApiError(400, (err as Error).message);
  }
});
