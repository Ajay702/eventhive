import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { ApiError, handle, ok, parseBody } from "@/lib/api";
import { loginSchema } from "@/lib/validation";

export const POST = handle(async (req) => {
  const { email, password } = await parseBody(req, loginSchema);
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }
  await createSession({ sub: admin.id, role: "admin" });
  return ok({ admin: { id: admin.id, name: admin.name } });
});
