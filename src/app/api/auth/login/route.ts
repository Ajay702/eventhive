import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { ApiError, handle, ok, parseBody } from "@/lib/api";
import { loginSchema } from "@/lib/validation";

export const POST = handle(async (req) => {
  const { email, password } = await parseBody(req, loginSchema);

  const org = await prisma.organization.findUnique({ where: { email } });
  // Same message for "no such email" and "wrong password" so emails can't be enumerated
  if (!org || !(await verifyPassword(password, org.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!org.isActive) throw new ApiError(403, "This organization has been deactivated. Contact the platform admin.");

  await createSession({ sub: org.id, role: "org" });
  return ok({ organization: { id: org.id, name: org.name } });
});
